package auditfixture;
import static org.junit.jupiter.api.Assertions.*;
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.function.Predicate;
import javax.imageio.ImageIO;
import com.aarovya.AarovyaBackendApplication;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.MissingNode;
import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;

@EnabledIfEnvironmentVariable(named="AAROVYA_RECORD_TEST_DB_URL",matches="jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
@EnabledIfEnvironmentVariable(named="AAROVYA_HTTP_AUDIT",matches="true")
class ApiHttpAuditTests {
    private final ObjectMapper json=new ObjectMapper();
    private final HttpClient http=HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
    private final List<String> rows=new ArrayList<>();
    private final Set<String> positiveRoutes=new LinkedHashSet<>();
    private String base,mode,patient,other,doctor,applicant,admin,reviewer;
    private int passed,failed,blocked;
    private JdbcTemplate jdbc;
    private static final byte[] PDF="%PDF-1.4\nSynthetic audit document\n%%EOF".getBytes(StandardCharsets.UTF_8);
    private static final byte[] PDF2="%PDF-1.4\nSynthetic second version\n%%EOF".getBytes(StandardCharsets.UTF_8);
    record Body(byte[] bytes,String type){}
    record Result(int status,byte[] bytes,HttpHeaders headers,JsonNode json){}
    @Test void runActualHttpAudit() throws Exception {
        Path storage=Files.createTempDirectory("aarovya-http-audit-files-");
        try {
            mode="Unchanged production security";
            try(var context=start(AarovyaBackendApplication.class,storage,null)){
                base=url(context); productionChecks();
            }
            mode="Test-only shared adapters + real B3/PostgreSQL + loopback AI stub";
            try(var fast=new HttpAuditApplication.FastAiFixture();var context=start(HttpAuditApplication.class,storage,fast)){
                base=url(context);jdbc=context.getBean(JdbcTemplate.class);
                var fixture=context.getBean(HttpAuditApplication.FixtureIdentity.class);
                seed();
                patient=fixture.issue(1L);applicant=fixture.issue(2L);admin=fixture.issue(3L);
                reviewer=fixture.issue(4L);doctor=fixture.issue(5L);other=fixture.issue(6L);
                try { workflows(fixture); } finally { clearRows(); }
            }
        } finally {
            writeResults();
            try(var files=Files.list(storage)){for(Path file:files.toList())Files.deleteIfExists(file);}
            Files.deleteIfExists(storage);
        }
        assertEquals(36,positiveRoutes.size());
        assertEquals(36,blocked);
        assertTrue(rows.size()>=180);
    }
    private ConfigurableApplicationContext start(Class<?> config,Path storage,HttpAuditApplication.FastAiFixture fast){
        List<String> args=new ArrayList<>(List.of("--server.address=127.0.0.1","--server.port=0",
                "--spring.datasource.url="+System.getenv("AAROVYA_RECORD_TEST_DB_URL"),
                "--spring.datasource.username="+System.getenv("AAROVYA_RECORD_TEST_DB_USERNAME"),
                "--spring.datasource.password="+System.getenv("AAROVYA_RECORD_TEST_DB_PASSWORD"),
                "--spring.flyway.enabled=true","--spring.flyway.locations=classpath:db/record-test-fixtures,classpath:db/member3-pending",
                "--aarovya.storage.root="+storage,"--aarovya.emergency.qr.max-lifetime=PT1H",
                "--aarovya.emergency.grant.max-lifetime=PT15M","--spring.main.banner-mode=off"));
        if(fast!=null){args.add("--aarovya.ai.base-url="+fast.baseUrl());args.add("--aarovya.ai.service-secret="+fast.secret());
            args.add("--aarovya.ai.manifest-secret="+UUID.randomUUID()+UUID.randomUUID());args.add("--aarovya.rate-limit.ai-read-per-minute=12");}
        return new SpringApplicationBuilder(config).run(args.toArray(String[]::new));
    }
    private String url(ConfigurableApplicationContext context){
        return "http://127.0.0.1:"+((ServletWebServerApplicationContext)context).getWebServer().getPort()+"/api/v1";
    }
    private void productionChecks() throws Exception {
        JsonNode collection=json.readTree(Files.readString(Path.of("postman/AAROVYA_Member3.postman_collection.json")));
        for(JsonNode folder:collection.path("item")){
            if(folder.path("name").asText().equals("Current foundation check"))continue;
            for(JsonNode item:folder.path("item")){
                JsonNode req=item.path("request");
                String path=req.path("url").asText().replace("{{baseUrl}}","").split("\\?")[0].replaceAll("\\{\\{[^}]+}}","1");
                String method=req.path("method").asText();
                String route=method+" "+path;
                Body body=method.equals("GET")||method.equals("DELETE")?null:j("{}");
                Result result=check(route,method,path,body,null,"Anonymous security gate",403,null);
                check(route,method,path,body,"invalid-credential","Invalid bearer gate",403,null);
                add(route,"Production positive contract","Shared authentication required",result.status(),"BLOCKED","Production deny-all; real shared services absent");
            }
        }
    }
    private void seed(){
        clearRows();jdbc.update("UPDATE users SET status='ACTIVE'");
        jdbc.update("UPDATE \"doctorProfiles\" SET verification_status='PENDING'");
        jdbc.update("UPDATE \"doctorProfiles\" SET verification_status='APPROVED' WHERE user_id=5");
        jdbc.update("UPDATE laboratories SET verification_status='PENDING'");
        jdbc.update("DELETE FROM \"authSessions\"");jdbc.update("INSERT INTO \"authSessions\" (user_id) VALUES (6)");
    }
    private void clearRows(){
        for(String table:List.of("aiJobs","aiConversations","verifications","complaints","emergencyAccessGrants","emergencyAccessRequests","emergencyQrTokens","emergencyProfiles","medicalTimeline","recordVersions","medicalRecords"))
            jdbc.update("DELETE FROM \""+table+"\"");
    }
    private void workflows(HttpAuditApplication.FixtureIdentity fixture) throws Exception {
        Map<String,String> metadata=Map.of("title","Synthetic audit record","recordType","LAB_REPORT","recordDate","2026-12-19","description","Synthetic only","source","PATIENT_UPLOAD");
        Result r=op("POST","/patients/{id}/records",1L,patient,other,201,mp(metadata,"file",PDF,"application/pdf"),mp(metadata,"file","invalid".getBytes(),"application/pdf"),mp(Map.of(),"file",PDF,"application/pdf"),415,400,x->x.path("data").path("recordId").asLong()>0);
        long record=id(r,"recordId");
        byte[] oversized = new byte[20 * 1024 * 1024 + 1];
        System.arraycopy(PDF, 0, oversized, 0, PDF.length);
        check("POST /patients/{id}/records","POST","/patients/1/records",mp(metadata,"file",oversized,"application/pdf"),patient,"Actual multipart >20 MiB",413,error());
        db("POST /patients/{id}/records","Record, version, timeline persisted",count("SELECT count(*) FROM \"medicalRecords\" WHERE record_id=? AND patient_id=1",record)==1&&count("SELECT count(*) FROM \"recordVersions\" WHERE record_id=?",record)==1&&count("SELECT count(*) FROM \"medicalTimeline\" WHERE record_id=?",record)==1);
        long version=jdbc.queryForObject("SELECT record_version_id FROM \"recordVersions\" WHERE record_id=?",Long.class,record);
        get("/patients/{id}/records?page=0&size=20&recordType=LAB_REPORT",1L,patient,other,x->x.path("meta").path("total").asLong()==1);
        get("/records/{id}",record,patient,other,x->x.path("data").path("recordId").asLong()==record&&!x.path("data").has("storageKey"));
        get("/records/{id}/versions?page=0&size=20",record,patient,other,x->x.path("data").get(0).path("recordVersionId").asLong()==version);
        r=op("POST","/records/{id}/versions",record,patient,other,201,mp(Map.of(),"file",PDF2,"application/pdf"),mp(Map.of(),"file",PDF,"text/plain"),mp(Map.of("dummy","x"),null,null,null),415,400,x->x.path("data").path("versionNumber").asInt()==2);
        long version2=id(r,"recordVersionId");
        check("POST /records/{id}/versions","POST","/records/"+record+"/versions",mp(Map.of(),"file",oversized,"application/pdf"),patient,"Actual multipart >20 MiB",413,error());
        db("POST /records/{id}/versions","Two unique versions and two events",count("SELECT count(DISTINCT version_number) FROM \"recordVersions\" WHERE record_id=?",record)==2&&count("SELECT count(*) FROM \"medicalTimeline\" WHERE record_id=?",record)==2);
        r=get("/record-versions/{id}/download",version,patient,other,null);
        db("GET /record-versions/{id}/download","Original bytes and no-store",Arrays.equals(PDF,r.bytes())&&r.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        r=check("GET /record-versions/{id}/download","GET","/record-versions/"+version2+"/download",null,patient,"New version binary",200,null);
        db("GET /record-versions/{id}/download","New bytes",Arrays.equals(PDF2,r.bytes()));
        String expiry=OffsetDateTime.now().plusMinutes(40).toString();
        post("/records/{id}/share",record,patient,other,201,j(Map.of("recipientId",5,"purpose","Synthetic review","permissions",Map.of("read",true,"download",true,"ai",true),"expiresAt",expiry)),j(Map.of("recipientId",5,"purpose","Synthetic review","permissions",Map.of("read",true),"expiresAt",OffsetDateTime.now().minusMinutes(1).toString())),400,x->x.path("data").path("recipientId").asLong()==5);
        post("/records/{id}/authenticity-reviews",record,doctor,patient,200,j(Map.of("recordVersionId",version,"decision","VERIFIED","reason","Synthetic")),j(Map.of("recordVersionId",version,"decision","UNVERIFIED","reason","Synthetic")),400,x->x.path("data").path("authenticityStatus").asText().equals("VERIFIED"));
        db("POST /records/{id}/authenticity-reviews","Verified status persisted","VERIFIED".equals(str("SELECT authenticity_status FROM \"recordVersions\" WHERE record_version_id=?",version)));
        get("/patients/{id}/timeline?page=0&size=20&from=2026-12-19&to=2026-12-20",1L,patient,other,x->x.path("meta").path("total").asLong()>=1);
        check("GET /patients/{id}/timeline","GET","/patients/1/timeline?from=not-a-date",null,patient,"Malformed date",400,error());
        check("GET /record-versions/{id}/download","GET","/record-versions/"+version+"/download",null,doctor,"Recipient before revoke",200,null);
        fixture.revokeConsent(record);
        check("GET /record-versions/{id}/download","GET","/record-versions/"+version+"/download",null,doctor,"Revoked recipient denied",404,error());

        r=op("PUT","/patients/{id}/emergency-profile",1L,patient,other,200,j(Map.of("bloodGroup","O+","allergies","Synthetic allergy","medicalConditions","Synthetic condition","essentialMedications","Synthetic medication","emergencyNotes","Synthetic note")),j(Map.of("bloodGroup","invalid-too-long")),null,400,0,x->x.path("data").path("bloodGroup").asText().equals("O+"));
        long profile=id(r,"emergencyProfileId");
        int pv=r.json().path("data").path("version").asInt();
        check("PUT /patients/{id}/emergency-profile","PUT","/patients/1/emergency-profile",j("{}"),patient,"Missing update version",409,error());
        check("PUT /patients/{id}/emergency-profile","PUT","/patients/1/emergency-profile",j(Map.of("bloodGroup","A+","version",pv)),patient,"Valid optimistic update",200,x->x.path("data").path("bloodGroup").asText().equals("A+"));
        check("PUT /patients/{id}/emergency-profile","PUT","/patients/1/emergency-profile",
                j(Map.of("allergies","x".repeat(10001),"version",pv+1)),patient,"Oversize text field rejected",400,error());
        db("PUT /patients/{id}/emergency-profile","Profile and updated version persist",count("SELECT count(*) FROM \"emergencyProfiles\" WHERE emergency_profile_id=? AND version>0",profile)==1);
        get("/patients/{id}/emergency-profile",1L,patient,other,x->x.path("data").path("emergencyProfileId").asLong()==profile);
        r=post("/patients/{id}/emergency-qr",1L,patient,other,201,j(Map.of("expiresAt",expiry)),j(Map.of("expiresAt",OffsetDateTime.now().minusMinutes(1).toString())),400,x->x.path("data").path("qrImageBase64").isTextual()&&!x.path("data").has("tokenHash"));
        long qr=id(r,"qrId");
        String raw=decode(r.json().path("data").path("qrImageBase64").asText());
        db("POST /patients/{id}/emergency-qr","QR opaque payload and hash-only DB",raw.matches("[A-Za-z0-9_-]{43}")&&!raw.equals(str("SELECT token_hash FROM \"emergencyQrTokens\" WHERE qr_id=?",qr)));
        r=post("/emergency-access/requests",null,doctor,patient,201,j(Map.of("token",raw,"justification","Synthetic emergency access request")),j(Map.of("token","invalid","justification","Synthetic emergency access request")),404,x->x.path("data").path("status").asText().equals("PENDING")&&!x.path("data").has("patientId"));
        long req=id(r,"requestId");
        check("POST /emergency-access/requests","POST","/emergency-access/requests",j(Map.of("token",raw,"justification","Synthetic emergency justification")),fixture.issueWithoutMfa(5L),"Verified doctor without current MFA",403,error());
        check("POST /emergency-access/requests/{id}/authorize","POST","/emergency-access/requests/"+req+"/authorize",j(Map.of("decision","APPROVED","reason","Synthetic independent decision")),fixture.issueWithoutMfa(3L),"Administrator without current MFA",403,error());
        db("POST /emergency-access/requests","Pending request for original doctor",count("SELECT count(*) FROM \"emergencyAccessRequests\" WHERE request_id=? AND professional_id=5 AND status='PENDING'",req)==1);
        r=post("/emergency-access/requests/{id}/authorize",req,admin,doctor,200,j(Map.of("decision","APPROVED","reason","Synthetic independent decision")),j(Map.of("decision","PENDING","reason","Synthetic")),400,x->x.path("data").path("status").asText().equals("APPROVED")&&x.path("data").path("grantId").asLong()>0);
        long grant=id(r,"grantId");
        db("POST /emergency-access/requests/{id}/authorize","One grant and approved request",count("SELECT count(*) FROM \"emergencyAccessGrants\" WHERE request_id=?",req)==1&&"APPROVED".equals(str("SELECT status FROM \"emergencyAccessRequests\" WHERE request_id=?",req)));
        get("/emergency-access/grants/{id}/profile",grant,doctor,patient,x->x.path("data").has("bloodGroup")&&!x.path("data").has("patientId"));
        get("/patients/{id}/emergency-access-history?page=0&size=20",1L,patient,other,x->x.path("meta").path("total").asLong()>0);
        post("/emergency-access/{id}/reviews",grant,reviewer,admin,200,j(Map.of("decision","ACCEPTED","notes","Synthetic review")),j(Map.of("decision","","notes","Synthetic")),400,x->x.path("data").path("reviewedBy").asLong()==4);
        db("POST /emergency-access/{id}/reviews","Independent reviewer persisted",count("SELECT count(*) FROM \"emergencyAccessGrants\" WHERE grant_id=? AND reviewed_by=4",grant)==1);
        op("POST","/emergency-qr/{id}/revoke",qr,patient,other,204,null,null,null,0,0,null);
        db("POST /emergency-qr/{id}/revoke","QR and grant revoked","REVOKED".equals(str("SELECT status FROM \"emergencyQrTokens\" WHERE qr_id=?",qr))&&count("SELECT count(*) FROM \"emergencyAccessGrants\" WHERE grant_id=? AND revoked_at IS NOT NULL",grant)==1);
        check("GET /emergency-access/grants/{id}/profile","GET","/emergency-access/grants/"+grant+"/profile",null,doctor,"Read after QR revoke",403,error());

        check("POST /verifications","POST","/verifications",mp(Map.of("doctorId","1"),"evidence",oversized,"application/pdf"),applicant,"Actual multipart >20 MiB",413,error());
        r=op("POST","/verifications",null,applicant,patient,201,mp(Map.of("doctorId","1"),"evidence",PDF,"application/pdf"),mp(Map.of("doctorId","1","labId","1"),"evidence",PDF,"application/pdf"),mp(Map.of("doctorId","1"),null,null,null),400,400,x->x.path("data").path("status").asText().equals("PENDING")&&!x.path("data").has("documentStorageKey"));
        long verification=id(r,"verificationId");
        db("POST /verifications","Pending application persists","PENDING".equals(str("SELECT status FROM verifications WHERE verification_id=?",verification)));
        get("/admin/verifications?page=0&size=20&status=PENDING",null,admin,patient,x->x.path("meta").path("total").asLong()==1);
        post("/admin/verifications/{id}/decision",verification,admin,applicant,200,j(Map.of("decision","APPROVED","reason","Synthetic decision")),j(Map.of("decision","PENDING","reason","Synthetic")),400,x->x.path("data").path("status").asText().equals("APPROVED"));
        db("POST /admin/verifications/{id}/decision","Application and synthetic professional approved","APPROVED".equals(str("SELECT status FROM verifications WHERE verification_id=?",verification))&&"APPROVED".equals(str("SELECT verification_status FROM \"doctorProfiles\" WHERE doctor_id=1")));
        r=post("/complaints",null,patient,null,201,j(Map.of("subject","Synthetic complaint","description","Synthetic description")),j(Map.of("subject","","description","Synthetic description")),400,x->x.path("data").path("userId").asLong()==1&&x.path("data").path("status").asText().equals("OPEN"));
        long complaint=id(r,"complaintId");
        db("POST /complaints","Own complaint persisted",count("SELECT count(*) FROM complaints WHERE complaint_id=? AND user_id=1",complaint)==1);
        get("/complaints?page=0&size=20",null,patient,null,x->x.path("meta").path("total").asLong()==1);
        check("GET /complaints","GET","/complaints?page=0&size=20",null,other,"Other reporter cannot see patient complaint",200,x->x.path("meta").path("total").asLong()==0);
        get("/admin/complaints?page=0&size=20&status=OPEN",null,admin,patient,x->x.path("meta").path("total").asLong()==1);
        post("/admin/complaints/{id}/decision",complaint,admin,patient,200,j(Map.of("status","RESOLVED","resolution","Synthetic resolution")),j(Map.of("status","OPEN","resolution","Synthetic")),409,x->x.path("data").path("status").asText().equals("RESOLVED"));
        db("POST /admin/complaints/{id}/decision","Resolved complaint and admin persisted",count("SELECT count(*) FROM complaints WHERE complaint_id=? AND status='RESOLVED' AND resolved_by=3",complaint)==1);
        get("/admin/accounts?page=0&size=20&status=ACTIVE",null,admin,patient,x->x.path("meta").path("total").asLong()>0&&!x.path("data").get(0).has("passwordHash"));
        get("/admin/audit-events?page=0&size=20&action=VERIFICATION_DECIDE",null,admin,patient,x->x.path("meta").path("total").asLong()>0);
        get("/admin/dashboard",null,admin,patient,x->x.path("data").path("approvedVerifications").asLong()==1&&x.path("data").path("resolvedComplaints").asLong()==1);

        r=post("/records/{id}/ai-processings",record,patient,other,202,j(Map.of("recordVersionId",version,"taskType","EXTRACT","language","en")),j(Map.of("recordVersionId",version,"taskType","EXTRACT","language","xx")),400,x->x.path("data").path("status").asText().equals("QUEUED"));
        long job=id(r,"jobId");
        check("POST /records/{id}/ai-processings","POST","/records/"+record+"/ai-processings",
                j(Map.of("recordVersionId",version,"taskType",0,"language","en")),patient,"Numeric enum rejected",400,error());
        check("POST /records/{id}/ai-processings","POST","/records/"+record+"/ai-processings",
                j(Map.of("recordVersionId",version+0.5,"taskType","EXTRACT","language","en")),patient,"Fractional ID rejected",400,error());
        db("POST /records/{id}/ai-processings","QUEUED persisted against version",count("SELECT count(*) FROM \"aiJobs\" WHERE job_id=? AND record_version_id=? AND status='QUEUED'",job,version)==1);
        get("/ai-jobs/{id}",job,patient,other,x->x.path("data").path("status").asText().equals("COMPLETED"));
        db("GET /ai-jobs/{id}","Terminal status/timestamp persisted",count("SELECT count(*) FROM \"aiJobs\" WHERE job_id=? AND status='COMPLETED' AND completed_at IS NOT NULL",job)==1);
        get("/records/{id}/ai-artifacts?page=0&size=20",record,patient,other,x->x.path("meta").path("total").asLong()==1&&x.path("data").get(0).path("jobId").asLong()==job);
        HttpAuditApplication.FastAiFixture.current().rejectNextJob(429);
        Result rejected = check("POST /records/{id}/ai-processings","POST","/records/"+record+"/ai-processings",
                j(Map.of("recordVersionId",version,"taskType","EXTRACT","language","en")),patient,
                "Definitive FastAPI rate limit",429,error());
        db("POST /records/{id}/ai-processings","Explicit refusal must not strand a QUEUED row",
                count("SELECT count(*) FROM \"aiJobs\" WHERE record_version_id=? AND status='QUEUED'",version)==0
                && count("SELECT count(*) FROM \"aiJobs\" WHERE record_version_id=? AND status='FAILED' AND error_code='AI_RATE_LIMIT' AND completed_at IS NOT NULL",version)==1);
        check("POST /records/{id}/ai-processings","POST","/records/"+record+"/ai-processings",
                j(Map.of("recordVersionId",version,"taskType","EXTRACT","language","en")),patient,
                "Retry after explicit refusal releases tuple",202,x->x.path("data").path("status").asText().equals("QUEUED"));
        r=post("/ai-conversations",null,patient,null,201,j(Map.of("patientId",1,"title","Synthetic conversation","language","mr")),j(Map.of("patientId",1,"title","Synthetic","language","xx")),400,x->x.path("data").path("status").asText().equals("ACTIVE"));
        long conv=id(r,"conversationId");
        check("POST /ai-conversations","POST","/ai-conversations",j(Map.of("patientId",1,"title","Other patient","language","en")),other,"Cross-patient creation",403,error());
        db("POST /ai-conversations","Creator, patient, language persisted",count("SELECT count(*) FROM \"aiConversations\" WHERE conversation_id=? AND created_by=1 AND patient_id=1 AND language='mr'",conv)==1);
        post("/ai-conversations/{id}/messages",conv,patient,other,200,j(Map.of("message","Explain synthetic report","recordVersionIds",List.of(version))),j(Map.of("message","","recordVersionIds",List.of(version))),400,x->x.path("data").path("messageId").asLong()>0&&x.path("data").path("senderType").asText().equals("ASSISTANT"));
        get("/ai-conversations/{id}/messages?page=0&size=20",conv,patient,other,x->x.path("meta").path("total").asLong()==1&&x.path("data").get(0).path("messageId").asLong()>0);
        op("DELETE","/ai-conversations/{id}",conv,patient,other,204,null,null,null,0,0,null);
        db("DELETE /ai-conversations/{id}","Archived row remains","ARCHIVED".equals(str("SELECT status FROM \"aiConversations\" WHERE conversation_id=?",conv)));
        check("GET /ai-conversations/{id}/messages","GET","/ai-conversations/"+conv+"/messages",null,patient,"Archived history denied",409,error());
        op("PATCH","/admin/accounts/{id}",6L,admin,patient,200,j(Map.of("status","SUSPENDED","reason","Synthetic suspension")),j(Map.of("status","UNKNOWN","reason","Synthetic")),j("{}"),400,400,x->x.path("data").path("status").asText().equals("SUSPENDED"));
        db("PATCH /admin/accounts/{id}","Fixture account suspended and sessions revoked","SUSPENDED".equals(str("SELECT status FROM users WHERE user_id=6"))&&count("SELECT count(*) FROM \"authSessions\" WHERE user_id=6 AND revoked_at IS NULL")==0);
        check("GET /complaints","GET","/complaints",null,other,"Suspended fixture token denied",401,error());
        boolean throttled = false;
        for (int attempt = 0; attempt < 15; attempt++) {
            Result read = send("GET", "/ai-jobs/"+job, null, patient);
            if (read.status() == 429) {
                throttled = error().test(read.json());
                add("GET /ai-jobs/{id}", "Authenticated local polling rate limit eventually returns 429",
                        "429 + standard error", read.status(), throttled ? "PASS" : "FAIL", describe(read));
                break;
            }
            boolean allowed = read.status() == 200 && read.json().path("data").path("jobId").asLong() == job;
            add("GET /ai-jobs/{id}", "Polling burst request " + (attempt + 1), "200 before limit",
                    read.status(), allowed ? "PASS" : "FAIL", describe(read));
            if (!allowed) break;
        }
        if (!throttled) add("GET /ai-jobs/{id}", "Rate limit reached within burst", "429", 0, "FAIL", "No matching 429");
    }


    private Result get(String path,Long id,String actor,String wrong,Predicate<JsonNode> verify)throws Exception{
        return op("GET",path,id,actor,wrong,200,null,null,null,0,0,verify);
    }
    private Result post(String path,Long id,String actor,String wrong,int status,Body body,Body invalid,int invalidStatus,Predicate<JsonNode> verify)throws Exception{
        return op("POST",path,id,actor,wrong,status,body,invalid,j("{}"),invalidStatus,400,verify);
    }
    private Result op(String method,String template,Long id,String actor,String wrong,int success,Body body,Body invalid,Body missing,int invalidStatus,int missingStatus,Predicate<JsonNode> verify)throws Exception{
        String path=id==null?template:template.replace("{id}",id.toString());
        String route=method+" "+template.split("\\?")[0];positiveRoutes.add(route);
        check(route,method,path,body,null,"Missing authentication",401,error());
        check(route,method,path,body,"wrong-token","Invalid authentication",401,error());
        if(wrong!=null){
            Result r=send(method,path,body,wrong);boolean ok=(r.status()==403||r.status()==404)&&error().test(r.json());
            add(route,"Wrong actor/role/scope","403 or concealed 404 + error",r.status(),ok?"PASS":"FAIL",describe(r));
        }
        if(id!=null){
            check(route,method,template.replace("{id}","0"),body,actor,"Nonpositive ID",400,error());
            check(route,method,template.replace("{id}","-1"),body,actor,"Negative ID",400,error());
            check(route,method,template.replace("{id}","not-a-number"),body,actor,"Malformed ID",400,error());
            Result absent=send(method,template.replace("{id}","999999"),body,actor);
            boolean denied=(absent.status()==403||absent.status()==404)&&error().test(absent.json());
            add(route,"Nonexistent or inaccessible resource ID","403 or 404 + error",absent.status(),denied?"PASS":"FAIL",describe(absent));
        }
        if(path.contains("page=0")){
            check(route,method,path.replace("page=0","page=-1"),body,actor,"Invalid page",400,error());
            check(route,method,path.replace("size=20","size=0"),body,actor,"Invalid page size",400,error());
        }
        if(path.contains("&status="))check(route,method,path.replaceAll("status=[A-Z_]+","status=UNKNOWN"),body,actor,"Invalid status filter",400,error());
        if(invalid!=null)check(route,method,path,invalid,actor,"Invalid request fields",invalidStatus,error());
        if(missing!=null)check(route,method,path,missing,actor,"Missing required fields",missingStatus,error());
        return check(route,method,path,body,actor,"Valid functional request",success,verify);
    }
    private Result check(String route,String method,String path,Body body,String token,String scenario,int expected,Predicate<JsonNode> verify)throws Exception{
        Result r=send(method,path,body,token);boolean ok=r.status()==expected;
        if(ok&&verify!=null){try{ok=verify.test(r.json());}catch(RuntimeException ex){ok=false;}}
        if(ok&&expected==204)ok=r.bytes().length==0;
        if(ok&&expected>=200&&expected<300&&expected!=204&&verify!=null)
            ok=r.json().path("meta").path("requestId").isTextual()
                    && r.headers().firstValue("Cache-Control").orElse("").contains("no-store");
        add(route,scenario,expected+(verify!=null?" + response assertion":""),r.status(),ok?"PASS":"FAIL",describe(r));
        return r;
    }
    private Result send(String method,String path,Body body,String token)throws Exception{
        HttpRequest.Builder request=HttpRequest.newBuilder(URI.create(base+path)).timeout(java.time.Duration.ofSeconds(20));
        if(token!=null)request.header("Authorization","Bearer "+token);
        if(body!=null)request.header("Content-Type",body.type());
        request.method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofByteArray(body.bytes()));
        HttpResponse<byte[]> response=http.send(request.build(),HttpResponse.BodyHandlers.ofByteArray());
        JsonNode payload=MissingNode.getInstance();
        if(response.headers().firstValue("Content-Type").orElse("").contains("json")&&response.body().length>0){
            try{payload=json.readTree(response.body());}catch(Exception ignored){}
        }
        return new Result(response.statusCode(),response.body(),response.headers(),payload);
    }
    private String describe(Result r){
        if(r.json().has("code"))return "Error code "+r.json().path("code").asText();
        if(r.json().has("data"))return "JSON data/meta envelope";
        return r.bytes().length==0?"Empty response":"HTTP content: "+r.headers().firstValue("Content-Type").orElse("unspecified");
    }
    private Predicate<JsonNode> error(){
        return node->node.hasNonNull("code") && ("FIXTURE_UNAUTHENTICATED".equals(node.path("code").asText())
                || (node.path("message").isTextual() && node.path("requestId").isTextual() && node.path("fieldErrors").isObject()));
    }
    private long id(Result r,String field){
        long id=r.json().path("data").path(field).asLong();
        if(id<=0)throw new IllegalStateException("Missing dependent workflow ID "+field+" (HTTP "+r.status()+")");
        return id;
    }
    private long count(String sql,Object... args){return jdbc.queryForObject(sql,Long.class,args);}
    private String str(String sql,Object... args){return jdbc.queryForObject(sql,String.class,args);}
    private void db(String route,String assertion,boolean pass){add(route,assertion,"Verified DB or byte evidence",0,pass?"PASS":"FAIL",pass?"Confirmed":"Mismatch");}
    private Body j(String text){return new Body(text.getBytes(StandardCharsets.UTF_8),"application/json");}
    private Body j(Map<String,?> data)throws Exception{return j(json.writeValueAsString(data));}
    private Body mp(Map<String,String> fields,String part,byte[] content,String type)throws Exception{
        String boundary="fixture"+UUID.randomUUID().toString().replace("-","");
        ByteArrayOutputStream b=new ByteArrayOutputStream();
        for(var entry:fields.entrySet())b.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+entry.getKey()+"\"\r\n\r\n"+entry.getValue()+"\r\n").getBytes(StandardCharsets.UTF_8));
        if(part!=null){b.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+part+"\"; filename=\"synthetic.pdf\"\r\nContent-Type: "+type+"\r\n\r\n").getBytes(StandardCharsets.UTF_8));b.write(content);b.write("\r\n".getBytes(StandardCharsets.UTF_8));}
        b.write(("--"+boundary+"--\r\n").getBytes(StandardCharsets.UTF_8));
        return new Body(b.toByteArray(),"multipart/form-data; boundary="+boundary);
    }
    private String decode(String base64)throws Exception{
        var image=ImageIO.read(new ByteArrayInputStream(Base64.getDecoder().decode(base64)));
        int w=image.getWidth(),h=image.getHeight();int[] pixels=image.getRGB(0,0,w,h,null,0,w);
        BinaryBitmap bitmap=new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(w,h,pixels)));
        return new com.google.zxing.qrcode.QRCodeReader().decode(bitmap,Map.of(DecodeHintType.PURE_BARCODE,true)).getText();
    }
    private void add(String route,String scenario,String expected,int status,String result,String actual){
        if(result.equals("PASS"))passed++;else if(result.equals("FAIL"))failed++;else blocked++;
        rows.add(String.join(" | ",mode,route,scenario,expected,status==0?"—":Integer.toString(status),actual,result));
    }
    private void writeResults()throws IOException{
        List<String> lines=new ArrayList<>(List.of("# HTTP audit observations","","PASS="+passed+", FAIL="+failed+", BLOCKED="+blocked+", functional contracts attempted="+positiveRoutes.size(),"","| Environment / dependencies | API | Scenario | Expected | HTTP | Actual | Result |","|---|---|---|---|---|---|---|"));
        rows.forEach(row->lines.add("| "+row+" |"));
        Files.write(Path.of("target/http-api-audit-observations.md"),lines,StandardCharsets.UTF_8);
    }
}

