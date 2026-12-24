import base64, datetime as dt, hashlib, hmac, json, os, re, subprocess, sys, time, urllib.error, urllib.request, uuid
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

BASE=os.environ.get('AAROVYA_TEST_BASE_URL', 'http://127.0.0.1:18080')
MAILBOX=Path(os.environ['AAROVYA_TEST_MAILBOX'])
REPORT=Path(os.environ['AAROVYA_TEST_REPORT'])
CHECKS=[]
STORAGE_ASSERTIONS=[]
RUN=uuid.uuid4().hex[:10]
FIXTURE=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jr1sAAAAASUVORK5CYII=')

def now(): return dt.datetime.now(dt.timezone.utc)
def stamp(value): return value.isoformat(timespec='seconds').replace('+00:00','Z')


def body_shape(value):
    if isinstance(value, dict):
        return {key: body_shape(item) for key, item in value.items()}
    if isinstance(value, list):
        return [body_shape(item) for item in value[:1]]
    return type(value).__name__


def check(method,path,expected,token=None,body=None,files=None,headers=None,name=None,required=True):
    headers=dict(headers or {})
    if method=='POST' and path=='/api/v1/payments/intents' and expected!=400:
        headers.setdefault('Idempotency-Key',uuid.uuid4().hex)
    if token: headers['Authorization']='Bearer '+token
    data=None
    if files is not None:
        boundary='AarovyaBoundary'+uuid.uuid4().hex
        parts=[]
        for key,value in (body or {}).items():
            parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode())
        for key,(filename,content,mime) in files.items():
            parts.extend([f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"; filename="{filename}"\r\nContent-Type: {mime}\r\n\r\n'.encode(), content, b'\r\n'])
        parts.append(f'--{boundary}--\r\n'.encode())
        data=b''.join(parts);headers['Content-Type']='multipart/form-data; boundary='+boundary
    elif body is not None:
        data=body if isinstance(body,bytes) else json.dumps(body,separators=(',',':')).encode();headers['Content-Type']='application/json'
    req=urllib.request.Request(BASE+path,data=data,headers=headers,method=method)
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(req,timeout=120) as res: status,kind,content=res.status,res.headers.get('Content-Type',''),res.read()
    except urllib.error.HTTPError as e: status,kind,content=e.code,e.headers.get('Content-Type',''),e.read()
    allowed=expected if isinstance(expected,(tuple,list,set)) else (expected,)
    passed=status in allowed
    obj=json.loads(content) if content and 'json' in kind else content
    code = None
    if status >= 400 and isinstance(obj, dict):
        error = obj.get('error')
        candidate = error.get('code') if isinstance(error, dict) else obj.get('code')
        if isinstance(candidate, str) and re.fullmatch(r'[A-Z][A-Z0-9_]{2,79}', candidate):
            code = candidate
    CHECKS.append({'name':name or method+' '+path,'method':method,'path':path,'expected':list(allowed),'actual':status,
                   'durationMs':round((time.perf_counter()-started)*1000,2),'errorCode':code,'pass':passed,
                   'bodyShape':body_shape(body) if isinstance(body, dict) else None,
                   'fileFields':list(files or {}),'requestHeaderNames':list(headers)})
    print(f'{"PASS" if passed else "FAIL"} {status} {name or method+" "+path}',flush=True)
    if not passed:
        if required:
            raise RuntimeError('HTTP check failed')
        return None
    return obj

def message_for(address,pattern):
    for _ in range(90):
        if MAILBOX.exists():
            for line in reversed(MAILBOX.read_text(encoding='utf-8').splitlines()):
                try: message=json.loads(line)
                except ValueError: continue
                if message['to']==address and (match:=re.search(pattern,message['body'])): return match.group(1)
        time.sleep(1)
    raise RuntimeError('Local SMTP message was not received')

def verify(address):
    token=message_for(address,r'verify-email\?token=([^\s]+)')
    check('POST','/api/auth/verify-email',200,body={'token':token},name='Verify email')

def login(address,password):
    result=check('POST','/api/auth/login',200,body={'email':address,'password':password},name='Login')
    if result.get('mfaRequired'):
        code=message_for(address,r'verification code is:\s*(\d{6})')
        result=check('POST','/api/auth/mfa/verify',200,body={'challengeId':result['challengeId'],'code':code},name='Complete MFA')
    return result

def register(label):
    address=f'aarovya.{label}.{RUN}@gmail.com'; password='Synthetic@'+uuid.uuid4().hex
    result=check('POST','/api/auth/register',201,body={'fullName':'Integration '+label.title(),'email':address,'password':password,'roleName':'PATIENT','dateOfBirth':'2001-01-01'},name='Register '+label)
    verify(address)
    return {'email':address,'password':password,'user':result['userId'],'patient':result['patientId']}

def data(result): return result.get('data',result) if isinstance(result,dict) else result

def id_of(result,key): return data(result)[key]

def sleep_until(instant):
    seconds=(instant-now()).total_seconds()
    if seconds>0:
        print(f'Waiting {int(seconds)+1}s for scheduled synthetic booking',flush=True);time.sleep(seconds+1)

def extra_member1_checks(pid,pt,doc,doctor,admin):
    check('GET',f'/api/patient-profiles/{pid}/access-history',200,pt)
    check('GET',f'/api/patient-profiles/{pid}/health-history',200,pt)
    history=check('POST',f'/api/patient-profiles/{pid}/health-history',201,pt,{'historyType':'CONDITION','title':'Synthetic condition','description':'Test only','eventDate':now().date().isoformat()})
    hid=history.get('historyId') or history.get('patientHistoryId')
    if hid:
        check('PATCH',f'/api/health-history/{hid}',201,pt,{'historyType':'CONDITION','title':'Synthetic correction','description':'Test only','eventDate':now().date().isoformat()})
    contact=check('POST',f'/api/patient-profiles/{pid}/emergency-contacts',201,pt,{'contactName':'Synthetic Contact','relationship':'Friend','phoneNumber':'9999900002','priority':1})
    contact_id=contact.get('contactId') or contact.get('emergencyContactId')
    check('GET',f'/api/patient-profiles/{pid}/emergency-contacts',200,pt)
    if contact_id:
        check('PATCH',f'/api/emergency-contacts/{contact_id}',200,pt,{'contactName':'Synthetic Contact','relationship':'Friend','phoneNumber':'9999900003','priority':1})
        check('DELETE',f'/api/emergency-contacts/{contact_id}',204,pt)
    delegation=check('POST',f'/api/patient-profiles/{pid}/delegations',201,pt,{'delegateId':doctor['user'],'permissions':['VIEW_PROFILE'],'validFrom':stamp(now()-dt.timedelta(minutes=1)),'expiresAt':stamp(now()+dt.timedelta(hours=1))})
    delegation_id=delegation['delegationId']
    check('GET',f'/api/patient-profiles/{pid}/delegations',200,pt)
    check('GET','/api/delegations/me',200,doc)
    check('GET',f'/api/patient-profiles/{pid}',200,doc)
    check('POST',f'/api/delegations/{delegation_id}/revoke',200,pt,{'reason':'Synthetic revoke'})
    check('GET',f'/api/patient-profiles/{pid}',403,doc,name='Revoked delegated profile access denied')
    check('GET','/api/users',200,admin)
    check('GET',f"/api/users/{doctor['user']}",200,admin)
    check('GET',f"/api/users/{doctor['user']}/roles",200,admin)

def check_account_lifecycle(patient, token, admin):
    profile = check('GET', '/api/patient-profiles/me', 200, token)
    profile_request = {'dateOfBirth': '2001-01-01', 'preferredLanguage': 'en', 'version': profile['version']}
    check('POST', '/api/patient-profiles/me', 409, token, profile_request, name='Registration already created the profile')
    updated = check('PUT', '/api/patient-profiles/me', 200, token, {**profile_request, 'bloodGroup': 'O+'})
    check('PUT', f"/api/patient-profiles/{patient['patient']}", 200, token, {**profile_request, 'version': updated['version']})
    check('GET', '/api/test/secure', 200, token)
    dependent = check('POST', f"/api/patient-profiles/{patient['patient']}/dependents", 201, token,
                      {'fullName': 'Synthetic Dependent', 'dateOfBirth': '2015-01-01', 'relationshipType': 'PARENT'})
    relationship_id = dependent['relationshipId']
    dependent_id = dependent['patientProfileId']
    decision_path = f'/api/patient-profiles/relationships/{relationship_id}/decision'
    check('GET', f'/api/v1/patients/{dependent_id}/records', 403, token, name='Pending guardian cannot access records')
    check('POST', decision_path, 403, token, {'verified': True}, name='Guardian cannot verify their own relationship')
    check('POST', decision_path, 200, admin, {'verified': True})
    check('POST', decision_path, 409, admin, {'verified': True}, name='Relationship decision can only be made once')
    check('GET', f'/api/v1/patients/{dependent_id}/records', 200, token, name='Verified guardian can access dependent records')
    check('GET', f'/api/v1/appointments?patientId={dependent_id}', 200, token, name='Verified guardian can access dependent appointments')
    check('GET', f"/api/patient-profiles/{patient['patient']}/relationships", 200, token)
    check('GET', '/api/patient-profiles/me/dependents', 200, token)
    account = register('account')
    address, password = account['email'], account['password']
    account_token = login(address, password)['token']
    challenge = check('POST', '/api/auth/mfa/setup', 200, account_token, {'factorType': 'EMAIL_OTP'})
    code = message_for(address, r'verification code is:\s*(\d{6})')
    check('POST', '/api/auth/mfa/setup/verify', 200, account_token, {'challengeId': challenge['challengeId'], 'code': code})
    account_token = login(address, password)['token']
    new_password = 'Synthetic@' + uuid.uuid4().hex
    check('POST', '/api/auth/change-password', 200, account_token, {'currentPassword': password, 'newPassword': new_password})
    check('GET', '/api/patient-profiles/me', 401, account_token, name='Password change revoked the old session')
    check('POST', '/api/auth/forgot-password', 202, body={'email': address})
    reset_token = message_for(address, r'reset-password\?token=([^\s]+)')
    reset_password = 'Synthetic@' + uuid.uuid4().hex
    check('POST', '/api/auth/reset-password', 200, body={'token': reset_token, 'newPassword': reset_password})
    session = login(address, reset_password)
    refreshed = check('POST', '/api/auth/refresh', 200, body={'refreshToken': session['refreshToken']})
    check('POST', '/api/auth/logout', 204, body={'refreshToken': refreshed['refreshToken']})
    user_id = account['user']
    check('PUT', f'/api/users/{user_id}', 200, admin, {'fullName': 'Updated Synthetic Account'})
    check('POST', f'/api/users/{user_id}/roles', 200, admin, {'roleName': 'DOCTOR'})
    check('DELETE', f'/api/users/{user_id}/roles/DOCTOR', 200, admin)
    check('PATCH', f'/api/users/{user_id}/deactivate', 200, admin)


def check_ai(patient_id, record_id, version_id, token, other_token, connected=False):
    job_path = f'/api/v1/records/{record_id}/ai-processings'
    job_request = {'recordVersionId': version_id, 'taskType': 'EXTRACT', 'language': 'en'}
    check('POST', job_path, 403, token, job_request, name='AI processing requires record consent')
    check('GET', '/api/v1/ai-jobs/9223372036854775807', 404, token, name='Unknown AI job')
    check('GET', f'/api/v1/records/{record_id}/ai-artifacts', 403, token,
          name='AI artifacts require record consent')

    created = check('POST', '/api/v1/ai-conversations', 201, token,
                    {'patientId': patient_id, 'language': 'en', 'title': 'Synthetic conversation'})
    conversation = f"/api/v1/ai-conversations/{id_of(created, 'conversationId')}"
    messages = conversation + '/messages'
    check('GET', messages, 401, name='AI message history requires authentication')
    check('GET', messages, 403, other_token, name='AI conversation is private to its creator')
    payload = {'message': 'Synthetic message', 'recordVersionIds': []}
    if connected:
        reply = data(check('POST', messages, 200, token, payload, name='Live Java-to-FastAPI text chat', required=False))
        history = data(check('GET', messages, 200, token, name='Stored AI reply read through Java'))
        if reply is not None:
            assert reply['message'] and any(item['messageId'] == reply['messageId'] for item in history)
    else:
        check('POST', messages, 503, token, payload, name='AI messages fail safely without the chatbot')
        check('GET', messages, 503, token, name='AI history fails safely without the read adapter')
    check('DELETE', conversation, 204, token)
    check('GET', messages, 409, token, name='Archived AI conversation does not expose history')


def check_live_ai_only():
    account = register('ai-retest')
    token = login(account['email'], account['password'])['token']
    check('POST', '/internal/ai/chat/authorization', 403, body={'signature': 'A' * 43},
          name='Missing internal service credential')
    conversation = check('POST', '/api/v1/ai-conversations', 201, token,
                         {'patientId': account['patient'], 'language': 'en', 'title': 'Live chat retest'})
    path = f"/api/v1/ai-conversations/{id_of(conversation, 'conversationId')}/messages"
    reply = data(check('POST', path, 200, token, {'message': 'Synthetic text chat', 'recordVersionIds': []},
                       name='Live Java-to-FastAPI text chat'))
    history = data(check('GET', path, 200, token, name='Stored AI reply read through Java'))
    assert reply['message'] and any(item['messageId'] == reply['messageId'] for item in history)


def execute_fixture_sql(statement):
    database = os.environ['AAROVYA_TEST_DB']
    if not re.fullmatch(r'aarovya_flow_[a-f0-9]{12}', database):
        raise RuntimeError('SQL fixtures require a generated integration database')
    port = os.environ.get('AAROVYA_TEST_DB_PORT', '55432')
    return subprocess.run(
        [os.environ['AAROVYA_TEST_PSQL'], '-X', '-At', '-F', '|', '-h', '127.0.0.1', '-p', port,
         '-U', 'aarovya_app', '-d', database, '-v', 'ON_ERROR_STOP=1', '-c', statement],
        check=True, capture_output=True, text=True).stdout.strip()


def check_storage_integrity(version_id, downloaded):
    result = execute_fixture_sql(
        'SELECT storage_key, checksum, file_size FROM "recordVersions" '
        f'WHERE record_version_id = {int(version_id)}')
    key, stored_checksum, stored_size = result.split('|')
    assert re.fullmatch(r'[0-9a-f-]{36}', key)
    file = Path(os.environ['AAROVYA_STORAGE_ROOT']) / key
    original_hash = hashlib.sha256(FIXTURE).hexdigest()
    assert original_hash == stored_checksum
    assert original_hash == hashlib.sha256(file.read_bytes()).hexdigest()
    assert original_hash == hashlib.sha256(downloaded).hexdigest()
    assert len(downloaded) == int(stored_size)
    STORAGE_ASSERTIONS.append({'versionId': int(version_id), 'assertion': 'Source, private file, download and PostgreSQL SHA-256 agree',
                               'passed': True})
    print('PASS storage bytes, downloaded bytes and database checksum match', flush=True)
    return file


def check_database_constraints():
    cases = [
        ('Duplicate email', '23505', '''
            INSERT INTO users (full_name, email, password_hash)
            SELECT 'Synthetic duplicate', email, 'synthetic-fixture' FROM users LIMIT 1
        '''),
        ('Duplicate role assignment', '23505', '''
            INSERT INTO "userRoles" (user_id, role_id)
            SELECT user_id, role_id FROM "userRoles" LIMIT 1
        '''),
        ('Role assignment foreign key', '23503', '''
            INSERT INTO "userRoles" (user_id, role_id)
            SELECT -1, role_id FROM roles LIMIT 1
        '''),
        ('Record version checksum immutability', '23514', '''
            UPDATE "recordVersions" SET checksum = repeat('0', 64)
            WHERE record_version_id = (SELECT min(record_version_id) FROM "recordVersions")
        '''),
        ('Audit event cannot be edited', 'P0001', '''
            UPDATE "auditLogs" SET reason = 'synthetic fixture'
            WHERE audit_id = (SELECT min(audit_id) FROM "auditLogs")
        '''),
    ]
    results = []
    for name, sqlstate, statement in cases:
        execute_fixture_sql(f"""
            DO $audit$ BEGIN
                BEGIN
                    {statement};
                    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='Expected constraint rejection';
                EXCEPTION WHEN SQLSTATE '{sqlstate}' THEN NULL;
                END;
            END $audit$;
        """)
        results.append({'name': name, 'expectedSqlstate': sqlstate, 'passed': True})
    REPORT.with_name('database-assertions.json').write_text(json.dumps(results, indent=2), encoding='utf-8')


def check_protected_routes():
    inventory = REPORT.with_name('actual-routes.json')
    if not inventory.exists():
        return
    public_auth = {
        'register', 'login', 'refresh', 'logout', 'forgot-password', 'reset-password',
        'verify-email', 'mfa/verify',
    }
    public_get = {
        '/api/v1/doctors', '/api/v1/doctors/{doctorId}', '/api/v1/doctors/{doctorId}/availability',
        '/api/v1/laboratories', '/api/v1/laboratories/{labId}/tests',
    }
    for route in json.loads(inventory.read_text()):
        method, pattern = route['method'], route['path']
        if (method == 'GET' and pattern in public_get
                or method == 'POST' and pattern.removeprefix('/api/auth/') in public_auth
                or '/webhooks/' in pattern):
            continue
        path = re.sub(r'\{[^{}]+\}', '1', pattern)
        status = 403 if path.startswith('/internal/') else 401
        check(method, path, status, body={'signature': 'A' * 43} if path.startswith('/internal/') else None,
              name='Missing service credential' if status == 403 else 'Missing JWT', required=False)
        time.sleep(0.07)


def create_independent_test_reviewer():
    reviewer = register('reviewer')
    user_id = int(reviewer['user'])
    # Production role assignment cannot grant administrator status.
    execute_fixture_sql(f'''INSERT INTO "userRoles" (user_id, role_id) SELECT {user_id}, role_id FROM roles WHERE role_name = 'ADMIN' ''')
    return login(reviewer['email'], reviewer['password'])['token']


def check_standalone_patient_profile():
    account = register('legacy-patient')
    patient_id, user_id = int(account['patient']), int(account['user'])
    # Public registration always creates a profile. Reproduce a pre-existing account without one.
    execute_fixture_sql(f'''UPDATE "patientProfiles" SET user_id = NULL WHERE patient_id = {patient_id} AND user_id = {user_id}''')
    token = login(account['email'], account['password'])['token']
    path = '/api/patient-profiles/me'
    check('GET', path, 404, token, name='Legacy patient has no profile before creation')
    check('POST', path, 400, token, {}, name='Profile creation requires date of birth')
    request = {'dateOfBirth': '2001-01-01', 'preferredLanguage': 'en'}
    created = check('POST', path, 201, token, request)
    fetched = check('GET', path, 200, token)
    assert fetched['patientProfileId'] == created['patientProfileId']
    check('POST', path, 409, token, request)


def check_legacy_professional_profiles(admin, laboratory_token):
    doctor = register('legacydoctor')
    check('POST', f"/api/users/{doctor['user']}/roles", 200, admin, {'roleName': 'DOCTOR'})
    doctor_token = login(doctor['email'], doctor['password'])['token']
    doctor_profile = check('POST', '/api/doctor-profiles/me', 200, doctor_token,
                           {'specialization': 'General Medicine', 'qualification': 'Synthetic qualification',
                            'medicalRegistrationNumber': 'LEGACY-DOC-' + RUN, 'yearsOfExperience': 2, 'consultationFee': 100})
    doctor_id = doctor_profile['doctorProfileId']
    check('POST', '/api/v1/verifications', 201, doctor_token, {'doctorId': doctor_id},
          files={'evidence': ('evidence.png', FIXTURE, 'image/png')})
    check('PATCH', f'/api/admin/doctors/{doctor_id}/verify', 200, admin)
    check('GET', f'/api/doctor-profiles/{doctor_id}', 200, admin)
    check('GET', f'/api/v1/doctors/{doctor_id}', 200)
    laboratory_profile = check('POST', '/api/laboratory-profiles/me', 200, laboratory_token,
                               {'laboratoryName': 'Legacy Synthetic Laboratory', 'registrationNumber': 'LEGACY-LAB-' + RUN,
                                'laboratoryAddress': 'Synthetic test address', 'contactNumber': '9999990000'})
    lab_id = laboratory_profile['laboratoryProfileId']
    verification = check('POST', '/api/v1/verifications', 201, laboratory_token, {'labId': lab_id},
                         files={'evidence': ('evidence.png', FIXTURE, 'image/png')})
    check('POST', f"/api/v1/admin/verifications/{id_of(verification, 'verificationId')}/decision", 200, admin,
          {'decision': 'APPROVED', 'reason': 'Synthetic integration review'})
    check('GET', f'/api/laboratory-profiles/{lab_id}', 200, admin)
    check('GET', f'/api/v1/laboratories/{lab_id}/staff', 200, laboratory_token,
          name='Legacy laboratory creation provisions its owner as manager')


def check_booking_changes(patient_token, doctor_token, lab_test_id, consultation_end):
    start = consultation_end + dt.timedelta(minutes=10)
    slots = []
    for offset in (0, 35, 70):
        begin = start + dt.timedelta(minutes=offset)
        saved = check('POST', '/api/v1/doctors/me/availability', 201, doctor_token,
                      {'startTime': stamp(begin), 'endTime': stamp(begin + dt.timedelta(minutes=30)), 'consultationMode': 'ONLINE'})
        slots.append(id_of(saved, 'availabilityId'))
    check('DELETE', f'/api/v1/availability/{slots[2]}', (200, 204), doctor_token)
    appointment = id_of(check('POST', '/api/v1/appointments', 201, patient_token,
                              {'availabilityId': slots[0], 'reason': 'Synthetic reschedule'}), 'appointmentId')
    check('POST', f'/api/v1/appointments/{appointment}/reschedule', 200, patient_token, {'newAvailabilityId': slots[1]})
    check('POST', f'/api/v1/appointments/{appointment}/cancel', 200, patient_token, {'reason': 'Synthetic cancellation'})
    booking = id_of(check('POST', '/api/v1/lab-bookings', 201, patient_token,
                          {'testId': lab_test_id, 'bookingTime': stamp(start)}), 'bookingId')
    if '--storage-audit' in sys.argv:
        intent = check('POST', '/api/v1/payments/intents', 201, patient_token,
                       {'bookingType': 'LAB_BOOKING', 'bookingId': booking}, name='Create lab intent for simulated failure')
        payment_path = f"/api/v1/payments/{id_of(intent, 'paymentId')}"
        check('POST', payment_path + '/mock-checkout', 200, patient_token, {'successful': False},
              name='Lab mock checkout simulates failure')
        assert data(check('GET', payment_path, 200, patient_token,
                          name='Lab payment persists FAILED status'))['status'] == 'FAILED'
    check('POST', f'/api/v1/lab-bookings/{booking}/cancel', 200, patient_token, {'reason': 'Synthetic cancellation'})


def book_once_concurrently(token, slot):
    barrier = Barrier(2)
    def book():
        barrier.wait(timeout=5)
        return data(check('POST', '/api/v1/appointments', (201, 409), token,
                          {'availabilityId': slot, 'reason': 'Synthetic simultaneous booking'},
                          name='Concurrent appointment reservation'))
    with ThreadPoolExecutor(max_workers=2) as pool:
        first, second = pool.submit(book), pool.submit(book)
        created = [item['appointmentId'] for item in (first.result(), second.result())
                   if isinstance(item, dict) and 'appointmentId' in item]
    assert len(created) == 1, 'Only one appointment may reserve the slot'
    count = execute_fixture_sql(f'SELECT count(*) FROM appointments WHERE availability_id = {int(slot)}')
    assert count == '1', 'Exactly one appointment row must reference the slot'
    REPORT.with_name('concurrency-assertions.json').write_text(json.dumps([{
        'name': 'Concurrent appointment booking', 'requests': 2,
        'persistedAppointments': int(count), 'passed': True}]), encoding='utf-8')
    print('PASS concurrent slot reservation persisted exactly one appointment', flush=True)
    return created[0]


def check_payment_webhook(intent):
    event = {'eventId': 'integration-' + RUN, 'providerOrderId': intent['providerOrderId'],
             'providerPaymentId': 'mock_pay_' + RUN, 'currency': 'INR', 'status': 'SUCCESS',
             'amountInMinorUnits': intent['amountInMinorUnits']}
    payload = json.dumps(event, separators=(',', ':')).encode('utf-8')
    secret = os.environ['MOCK_PAYMENT_WEBHOOK_SECRET'].encode('utf-8')
    signature = hmac.new(secret, payload, hashlib.sha256).hexdigest()
    headers = {'X-Payment-Signature': signature}
    check('POST', '/api/v1/payments/webhooks/mock', 200, body=payload, headers=headers)
    check('POST', '/api/v1/payments/webhooks/mock', 200, body=payload, headers=headers,
          name='Repeated mock payment event handled idempotently')


def main():
    admin_email=os.environ['AAROVYA_ADMIN_EMAIL']; admin_password=os.environ['AAROVYA_ADMIN_PASSWORD']
    verify(admin_email); admin=login(admin_email,admin_password)['token']
    reviewer = create_independent_test_reviewer() if os.environ.get('AAROVYA_TEST_DB') else None
    check('GET','/api/v1/admin/accounts',200,admin)
    check('GET','/api/v1/admin/dashboard',200,admin)
    check('GET','/api/roles',200,admin)
    patient=register('patient'); doctor=register('doctor'); manager=register('manager'); validator=register('validator')
    for account,role in ((doctor,'DOCTOR'),(manager,'LABORATORY'),(validator,'LABORATORY')):
        check('POST',f"/api/users/{account['user']}/roles",200,admin,{'roleName':role},name='Assign '+role+' role')
    pt=login(patient['email'],patient['password'])['token']; doc=login(doctor['email'],doctor['password'])['token']
    lab=login(manager['email'],manager['password'])['token']; val=login(validator['email'],validator['password'])['token']; pid=patient['patient']
    check_account_lifecycle(patient, pt, admin)
    check('GET','/api/v1/appointments',200,pt)
    doctor_profile=check('POST','/api/v1/doctors/me',201,doc,{'specialization':'General Medicine','qualification':'Synthetic test qualification','registrationNumber':'DOC-'+RUN,'experienceYears':5,'consultationFee':100})
    did=id_of(doctor_profile,'doctorId')
    check('GET','/api/doctor-profiles/me',200,doc)
    check('PATCH',f'/api/admin/doctors/{did}/verify',409,admin,name='Unsubmitted professional approval denied')
    verification=check('POST','/api/v1/verifications',201,doc,{'doctorId':did},files={'evidence':('evidence.png',FIXTURE,'image/png')})
    vid=id_of(verification,'verificationId')
    check('GET','/api/v1/admin/verifications',200,admin)
    check('POST',f'/api/v1/admin/verifications/{vid}/decision',200,admin,{'decision':'APPROVED','reason':'Synthetic integration review'})
    check('GET',f'/api/v1/doctors/{did}',200)
    check('GET','/api/v1/doctors?specialization=General',200)
    check('PUT','/api/doctor-profiles/me',200,doc,{'specialization':'General Medicine','qualification':'Synthetic test qualification','medicalRegistrationNumber':'DOC-'+RUN,'yearsOfExperience':5,'consultationFee':100})
    check('PATCH','/api/v1/doctors/me',200,doc,{'consultationFee':125})
    lab_profile=check('POST','/api/v1/laboratories',201,lab,{'labName':'Synthetic Laboratory','registrationNumber':'LAB-'+RUN,'address':'Synthetic Test Address','contactNumber':'9999990000'})
    lid=id_of(lab_profile,'labId')
    check('GET','/api/laboratory-profiles/me',200,lab)
    check('PUT','/api/laboratory-profiles/me',200,lab,{'laboratoryName':'Synthetic Laboratory','registrationNumber':'LAB-'+RUN,'laboratoryAddress':'Updated synthetic address','contactNumber':'9999990000'})
    check('POST','/api/v1/verifications',201,lab,{'labId':lid},files={'evidence':('evidence.png',FIXTURE,'image/png')})
    check('PATCH',f'/api/admin/laboratories/{lid}/verify',200,admin,name='Legacy approval routes through evidence workflow')
    check('GET','/api/v1/laboratories',200)
    check('PUT',f"/api/v1/laboratories/{lid}/staff/{validator['user']}",200,lab,{'role':'VALIDATOR','status':'ACTIVE'})
    check('GET',f'/api/v1/laboratories/{lid}/staff',200,lab)
    test_id=id_of(check('POST','/api/v1/laboratories/me/tests',201,lab,{'testName':'Synthetic test','description':'For API testing','price':50}),'testId')
    check('GET',f'/api/v1/laboratories/{lid}/tests',200)
    check('PATCH',f'/api/v1/lab-tests/{test_id}',200,lab,{'price':60})
    slot_start=now()+dt.timedelta(seconds=100); slot_end=slot_start+dt.timedelta(minutes=30)
    slot=id_of(check('POST','/api/v1/doctors/me/availability',201,doc,{'startTime':stamp(slot_start),'endTime':stamp(slot_end),'consultationMode':'ONLINE'}),'availabilityId')
    check('GET',f'/api/v1/doctors/{did}/availability',200)
    if '--storage-audit' in sys.argv:
        aid = book_once_concurrently(pt, slot)
    else:
        aid=id_of(check('POST','/api/v1/appointments',201,pt,{'availabilityId':slot,'reason':'Synthetic consultation'}),'appointmentId')
    check('GET',f'/api/v1/appointments/{aid}',200,pt);check('GET','/api/v1/appointments',200,doc)
    appointment_payment = {'bookingType':'APPOINTMENT','bookingId':aid}
    payment_headers = {'Idempotency-Key': 'appointment-' + RUN}
    payid=id_of(check('POST','/api/v1/payments/intents', (200,201),pt,appointment_payment,headers=payment_headers),'paymentId')
    if '--storage-audit' in sys.argv:
        retry = check('POST', '/api/v1/payments/intents', 201, pt, appointment_payment, headers=payment_headers,
                      name='Payment intent retry preserves the original payment ID')
        assert id_of(retry, 'paymentId') == payid
    check('GET',f'/api/v1/payments/{payid}',200,pt)
    check('POST',f'/api/v1/payments/{payid}/mock-checkout',200,pt,{'successful':True})
    if '--storage-audit' in sys.argv:
        assert data(check('GET', f'/api/v1/payments/{payid}', 200, pt,
                          name='Appointment payment persists SUCCESS status'))['status'] == 'SUCCESS'
    check('POST',f'/api/v1/appointments/{aid}/confirm',200,doc)
    booking_time=now()+dt.timedelta(seconds=75)
    bid=id_of(check('POST','/api/v1/lab-bookings',201,pt,{'testId':test_id,'bookingTime':stamp(booking_time)}),'bookingId')
    check('GET','/api/v1/lab-bookings',200,pt);check('GET',f'/api/v1/lab-bookings/{bid}',200,pt)
    labpay=check('POST','/api/v1/payments/intents',201,pt,{'bookingType':'LAB_BOOKING','bookingId':bid})
    check_payment_webhook(labpay)
    if '--storage-audit' in sys.argv:
        lab_payment_id = id_of(labpay, 'paymentId')
        assert data(check('GET', f'/api/v1/payments/{lab_payment_id}', 200, pt,
                          name='Lab webhook persists SUCCESS status'))['status'] == 'SUCCESS'
    record=id_of(check('POST',f'/api/v1/patients/{pid}/records',201,pt,{'title':'Synthetic report','recordType':'LAB_REPORT','recordDate':now().date().isoformat(),'source':'PATIENT'},files={'file':('report.png',FIXTURE,'image/png')}),'recordId')
    check('GET',f'/api/v1/patients/{pid}/records',200,pt);check('GET',f'/api/v1/records/{record}',200,pt)
    check('GET',f'/api/v1/records/{record}',404,doc,name='Doctor cannot read record before consent')
    versions=data(check('GET',f'/api/v1/records/{record}/versions',200,pt))
    if isinstance(versions,dict): versions=versions.get('content',versions.get('items',[]))
    first=versions[0]['recordVersionId']
    if '--with-chatbot' in sys.argv or '--without-chatbot' in sys.argv:
        check_ai(pid, record, first, pt, val, connected='--with-chatbot' in sys.argv)
    raw=check('GET',f'/api/v1/record-versions/{first}/download',200,pt);assert raw==FIXTURE
    if '--storage-audit' in sys.argv:
        check_storage_integrity(first, raw)
    newer=id_of(check('POST',f'/api/v1/records/{record}/versions',201,pt,files={'file':('report-v2.png',FIXTURE,'image/png')}),'recordVersionId')
    if '--storage-audit' in sys.argv:
        check('GET', f'/api/v1/record-versions/{first}/download', 404, val, name='Unrelated account cannot download version')
        check('POST', f'/api/v1/records/{record}/versions', 415, pt,
              files={'file': ('invalid.pdf', b'Invalid synthetic file', 'application/pdf')}, name='Invalid PDF rejected')
        file = check_storage_integrity(first, check('GET', f'/api/v1/record-versions/{first}/download', 200, pt))
        original = file.read_bytes()
        try:
            file.write_bytes(bytes([original[0] ^ 1]) + original[1:])
            check('GET', f'/api/v1/record-versions/{first}/download', 503, pt, name='Corrupted file rejected')
        finally:
            file.write_bytes(original)
    consent=id_of(check('POST',f'/api/v1/records/{record}/share',201,pt,{'recipientId':doctor['user'],'purpose':'Synthetic clinical review','permissions':{'read':True,'download':True},'expiresAt':stamp(now()+dt.timedelta(hours=1))}),'consentId')
    check('GET',f'/api/patient-profiles/{pid}/consents',200,pt)
    check('GET',f'/api/consents/{consent}',200,pt)
    check('GET','/api/consents/me/received',200,doc)
    check('GET',f'/api/consents/{consent}/events',200,pt)
    check('GET',f'/api/v1/records/{record}',200,doc);check('GET',f'/api/v1/record-versions/{newer}/download',200,doc)
    check('POST',f'/api/v1/records/{record}/authenticity-reviews',200,doc,{'recordVersionId':newer,'decision':'VERIFIED','reason':'Synthetic review'})
    check('POST',f'/api/consents/{consent}/revoke',200,pt,{'reason':'Synthetic revoke'})
    check('GET',f'/api/v1/records/{record}',404,doc,name='Record access revoked across modules')
    legacy_consent=check('POST',f'/api/patient-profiles/{pid}/consents',201,pt,{'recordId':record,'recipientId':doctor['user'],'purpose':'Synthetic legacy consent','permissions':['VIEW_RECORD'],'expiresAt':stamp(now()+dt.timedelta(hours=1))})
    check('GET',f'/api/v1/records/{record}',200,doc)
    check('POST',f"/api/consents/{legacy_consent['consentId']}/revoke",200,pt)
    check('GET',f'/api/v1/patients/{pid}/timeline',200,pt)
    check('PUT',f'/api/v1/patients/{pid}/emergency-profile',200,pt,{'bloodGroup':'O+','allergies':'Synthetic'})
    check('GET',f'/api/v1/patients/{pid}/emergency-profile',200,pt)
    qr_data=data(check('POST',f'/api/v1/patients/{pid}/emergency-qr',201,pt,{'expiresAt':stamp(now()+dt.timedelta(minutes=10))}))
    qr=qr_data['qrId']
    import cv2, numpy as np
    qr_image=cv2.imdecode(np.frombuffer(base64.b64decode(qr_data['qrImageBase64']),dtype=np.uint8),cv2.IMREAD_GRAYSCALE)
    emergency_token,_,_=cv2.QRCodeDetector().detectAndDecode(qr_image)
    if not emergency_token:
        raise RuntimeError('QR scanner failed to decode the synthetic emergency QR')
    if emergency_token:
        emergency_request=id_of(check('POST','/api/v1/emergency-access/requests',201,doc,{'token':emergency_token,'justification':'Synthetic emergency access'}),'requestId')
        grant=id_of(check('POST',f'/api/v1/emergency-access/requests/{emergency_request}/authorize',200,admin,{'decision':'APPROVED','reason':'Synthetic emergency authorization'}),'grantId')
        check('GET',f'/api/v1/emergency-access/grants/{grant}/profile',200,doc)
        check('GET',f'/api/v1/patients/{pid}/emergency-access-history',200,pt)
        check('POST',f'/api/v1/emergency-access/{grant}/reviews',403,admin,{'decision':'REVIEWED','notes':'Independent review required'},name='Original approving admin cannot review own grant')
        if reviewer:
            check('POST',f'/api/v1/emergency-access/{grant}/reviews',200,reviewer,{'decision':'REVIEWED','notes':'Synthetic independent review'})
            if '--storage-audit' in sys.argv:
                check('POST',f'/api/v1/emergency-access/{grant}/reviews',409,reviewer,
                      {'decision':'REVIEWED','notes':'Synthetic independent review'},name='Duplicate emergency grant review denied')
    check('POST',f'/api/v1/emergency-qr/{qr}/revoke',204,pt)
    if emergency_token:
        check('GET',f'/api/v1/emergency-access/grants/{grant}/profile',(403,404,410),doc,name='Revoked QR grant is unusable')
    complaint=id_of(check('POST','/api/v1/complaints',201,pt,{'subject':'Synthetic issue','description':'Testing complaint workflow'}),'complaintId')
    check('GET','/api/v1/complaints',200,pt);check('GET','/api/v1/admin/complaints',200,admin)
    check('POST',f'/api/v1/admin/complaints/{complaint}/decision',200,admin,{'status':'RESOLVED','resolution':'Synthetic resolution'})
    sleep_until(slot_start)
    cid=id_of(check('POST',f'/api/v1/appointments/{aid}/consultations',201,doc),'consultationId')
    check('GET',f'/api/v1/consultations/{cid}',200,pt)
    check('POST',f'/api/v1/consultations/{cid}/messages',201,pt,{'message':'Synthetic message'})
    check('GET',f'/api/v1/consultations/{cid}/messages',200,doc)
    note=id_of(check('POST',f'/api/v1/consultations/{cid}/notes',201,doc,{'notes':'Synthetic clinical note'}),'noteId')
    check('POST',f'/api/v1/consultation-notes/{note}/finalize',200,doc)
    rx=check('POST',f'/api/v1/consultations/{cid}/prescriptions',201,doc,{'items':[{'medicineName':'Synthetic medicine','dosage':'1 test unit','frequency':'DAILY','duration':'7 days','instructions':'Test only'}]})
    check('GET',f'/api/v1/consultations/{cid}/prescriptions',200,pt)
    check('POST',f'/api/v1/consultations/{cid}/close',200,doc)
    itemid=data(rx)['items'][0]['itemId'] if 'itemId' in data(rx)['items'][0] else data(rx)['items'][0]['prescriptionItemId']
    today=now().date(); week=today+dt.timedelta(days=7)
    med=id_of(check('POST',f'/api/v1/patients/{pid}/medications',201,pt,{'source':'PRESCRIPTION','prescriptionItemId':itemid,'startDate':today.isoformat()}),'medicationId')
    check('GET',f'/api/v1/patients/{pid}/medications',200,pt)
    check('PATCH',f'/api/v1/medications/{med}',200,pt,{'endDate':week.isoformat()})
    schedule=id_of(check('POST',f'/api/v1/medications/{med}/schedules',201,pt,{'doseTime':'00:01:00','timezone':'UTC','frequency':'DAILY','effectiveFrom':today.isoformat(),'effectiveUntil':week.isoformat()}),'scheduleId')
    check('GET',f'/api/v1/patients/{pid}/dose-events?fromDate={today}&toDate={today+dt.timedelta(days=1)}',200,pt)
    check('POST',f'/api/v1/medication-schedules/{schedule}/dose-reports',200,pt,{'scheduledAt':today.isoformat()+'T00:01:00Z','doseStatus':'TAKEN','notes':'Synthetic dose'})
    check('PATCH',f'/api/v1/medication-schedules/{schedule}',200,pt,{'doseTime':'01:01:00','effectiveFrom':(today+dt.timedelta(days=1)).isoformat()})
    sleep_until(booking_time)
    check('POST',f'/api/v1/lab-bookings/{bid}/specimens',201,lab,{'specimenCode':'SYN-'+RUN,'specimenType':'SYNTHETIC'})
    result=id_of(check('POST',f'/api/v1/lab-bookings/{bid}/results',201,lab,{'resultData':{'syntheticValue':10,'units':'test'}}),'resultId')
    check('POST',f'/api/v1/lab-results/{result}/validate',200,val)
    publish_path = f'/api/v1/lab-results/{result}/publish'
    publish_body = {'idempotencyKey': 'publish-' + RUN}
    published = check('POST', publish_path, 200, val, publish_body, required=False)
    if published is None and CHECKS[-1]['actual'] == 503 and '--storage-audit' in sys.argv:
        state = execute_fixture_sql(
            f'SELECT status, record_version_id IS NULL FROM "labResults" WHERE result_id = {int(result)}')
        assert state == 'VALIDATED|t', state
        print('PASS failed publication left the result validated without a record version', flush=True)
        published = check('POST', publish_path, 200, val, publish_body,
                          name='Lab publication verified after dependency retry', required=False)
    if published is not None:
        check('GET',f'/api/v1/lab-results/{result}',200,pt)
        report_id=data(published)['recordVersionId']
        report_bytes=check('GET',f'/api/v1/record-versions/{report_id}/download',200,pt,name='Published lab report download')
        assert report_bytes.startswith(b'\x89PNG\r\n\x1a\n')
        check('GET',f'/api/v1/patients/{pid}/records',200,pt,name='Published lab result visible in medical records')
        check('GET',f'/api/v1/patients/{pid}/timeline',200,pt,name='Published lab result visible in timeline')
    notifications=check('GET','/api/v1/notifications',200,pt)
    if notifications.get('content'):
        check('PATCH',f"/api/v1/notifications/{notifications['content'][0]['notificationId']}",200,pt,{'isRead':True})
    check_booking_changes(pt, doc, test_id, slot_end)
    extra_member1_checks(pid,pt,doc,doctor,admin)
    check_legacy_professional_profiles(admin, val)
    if '--storage-audit' in sys.argv:
        check_standalone_patient_profile()
    check('GET','/api/v1/admin/audit-events',200,admin)
    check('PATCH',f"/api/v1/admin/accounts/{doctor['user']}",200,admin,{'status':'SUSPENDED','reason':'Synthetic access revocation'})
    check('GET','/api/v1/appointments',401,doc,name='Suspended doctor token revoked')
    if '--storage-audit' in sys.argv:
        check_database_constraints()
        check_protected_routes()



def check_independent_emergency_review():
    import cv2
    import numpy as np

    address = os.environ['AAROVYA_ADMIN_EMAIL']
    verify(address)
    admin = login(address, os.environ['AAROVYA_ADMIN_PASSWORD'])['token']
    reviewer = create_independent_test_reviewer()
    patient = register('patient')
    doctor = register('doctor')
    check('POST', f"/api/users/{doctor['user']}/roles", 200, admin, {'roleName': 'DOCTOR'})
    patient_token = login(patient['email'], patient['password'])['token']
    doctor_token = login(doctor['email'], doctor['password'])['token']
    doctor_input = {'specialization': 'General Medicine', 'qualification': 'Synthetic test qualification',
                    'registrationNumber': 'DOCTOR-' + RUN, 'experienceYears': 5, 'consultationFee': 100}
    doctor_id = id_of(check('POST', '/api/v1/doctors/me', 201, doctor_token, doctor_input), 'doctorId')
    application = check('POST', '/api/v1/verifications', 201, doctor_token, {'doctorId': doctor_id},
                        files={'evidence': ('evidence.png', FIXTURE, 'image/png')})
    check('POST', f"/api/v1/admin/verifications/{id_of(application, 'verificationId')}/decision", 200, admin,
          {'decision': 'APPROVED', 'reason': 'Synthetic integration review'})
    patient_id = patient['patient']
    check('PUT', f'/api/v1/patients/{patient_id}/emergency-profile', 200, patient_token, {'bloodGroup': 'O+'})
    qr = data(check('POST', f'/api/v1/patients/{patient_id}/emergency-qr', 201, patient_token,
                    {'expiresAt': stamp(now() + dt.timedelta(minutes=10))}))
    image = cv2.imdecode(np.frombuffer(base64.b64decode(qr['qrImageBase64']), dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    token, _, _ = cv2.QRCodeDetector().detectAndDecode(image)
    if not token:
        raise RuntimeError('QR scanner failed to decode the synthetic emergency QR')
    request = check('POST', '/api/v1/emergency-access/requests', 201, doctor_token,
                    {'token': token, 'justification': 'Synthetic emergency access'})
    decision = check('POST', f"/api/v1/emergency-access/requests/{id_of(request, 'requestId')}/authorize", 200, admin,
                     {'decision': 'APPROVED', 'reason': 'Synthetic emergency authorization'})
    review_path = f"/api/v1/emergency-access/{id_of(decision, 'grantId')}/reviews"
    review_body = {'decision': 'REVIEWED', 'notes': 'Synthetic independent review'}
    check('POST', review_path, 403, admin, review_body, name='Original approving admin cannot review own grant')
    check('POST', review_path, 200, reviewer, review_body, name='Independent administrator reviewed emergency grant')
    check('POST', review_path, 409, reviewer, review_body, name='Duplicate emergency grant review denied')
    if '--without-chatbot' in sys.argv:
        record = check('POST', f'/api/v1/patients/{patient_id}/records', 201, patient_token,
                       {'title': 'Synthetic AI source', 'recordType': 'LAB_REPORT',
                        'recordDate': now().date().isoformat(), 'source': 'PATIENT'},
                       files={'file': ('report.png', FIXTURE, 'image/png')})
        record_id = id_of(record, 'recordId')
        versions = data(check('GET', f'/api/v1/records/{record_id}/versions', 200, patient_token))
        check_ai(patient_id, record_id, versions[0]['recordVersionId'], patient_token, doctor_token)
        check_standalone_patient_profile()


try:
    if '--ai-only' in sys.argv:
        check_live_ai_only()
    elif '--emergency-review-only' in sys.argv:
        check_independent_emergency_review()
    else:
        main()
finally:
    REPORT.write_text(json.dumps(CHECKS,indent=2),encoding='utf-8')
    if STORAGE_ASSERTIONS:
        REPORT.with_name('storage-assertions.json').write_text(json.dumps(STORAGE_ASSERTIONS, indent=2), encoding='utf-8')
    print(f'{sum(c["pass"] for c in CHECKS)}/{len(CHECKS)} passed',flush=True)
if any(not check['pass'] for check in CHECKS):
    sys.exit(1)
