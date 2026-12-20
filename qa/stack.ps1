$ErrorActionPreference='Stop'
$qa=Join-Path $env:TEMP 'deskrelay-qa'
if (!$env:JAVA_HOME) {throw 'Set JAVA_HOME to your JDK 17 or 22 folder.'}
$db=New-Item -Type Directory -Path (Join-Path $qa ([guid]::NewGuid().ToString()))
$env:MONGO_URI='mongodb://127.0.0.1:37191'
$env:MONGO_DATABASE='local_qa'
$env:JWT_SECRET=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
$env:ADMIN_SIGNUP_KEY=[guid]::NewGuid().ToString('N')
$env:FRONTEND_URL='http://127.0.0.1:4183'
$env:BREVO_API_KEY=''
$env:BREVO_SENDER_EMAIL=''
$mongo=Start-Process mongod.exe -WindowStyle Hidden -ArgumentList "--bind_ip 127.0.0.1 --port 37191 --dbpath $($db.FullName) --logpath $($db.FullName)\mongo.log" -PassThru
try {
Start-Sleep -Seconds 2
if($mongo.HasExited){throw 'Temporary mongo failed'}
Push-Location jobcard-spring-backend
try {
mvn -q package "-Dtest.mongo.port=37191" *> "$qa/maven.log"
if($LASTEXITCODE){throw 'Maven tests failed'}
Get-Content target/surefire-reports/*.txt | Select-String 'Tests run'
$app=Start-Process "$env:JAVA_HOME\bin\java.exe" -WindowStyle Hidden -ArgumentList '-jar target/jobcard-management-1.0.0.jar --server.port=18765 --server.address=127.0.0.1' -RedirectStandardOutput "$qa\spring.log" -RedirectStandardError "$qa\spring-error.log" -PassThru
}finally{Pop-Location}
for($i=0;$i -lt 25;$i++){
 if($app.HasExited){throw 'Application failed'}
 try{if((Invoke-WebRequest http://127.0.0.1:18765/health -TimeoutSec 1).StatusCode -eq 200){break}}catch{ Start-Sleep -Milliseconds 500 }
}
if($i -eq 25 -or $app.HasExited){throw 'Test server not ready'}
node jobcard-react-frontend/qa/workflow.mjs
if($LASTEXITCODE){throw 'Workflow test failed'}
}finally{
foreach($process in @($app,$mongo)){if($process -and !$process.HasExited){Stop-Process -Id $process.Id; $process.WaitForExit()}}
if ($db.Parent.FullName -eq (Resolve-Path $qa).Path -and $db.Name -match '^[0-9a-f-]{36}$'){Remove-Item -LiteralPath $db.FullName -Recurse -Force}
}
