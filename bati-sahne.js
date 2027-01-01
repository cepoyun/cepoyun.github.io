[eval]:1
console.log('window.'+'westScene'+'='+JSON.stringify([art0.jpg,art2.jpg].map(f=>'data:'+(f.endsWith('mp3')?'audio/mpeg':'image/jpeg')+';base64,'+require('fs').readFileSync(f).toString('base64'))))
                                                      ^

ReferenceError: art0 is not defined
    at [eval]:1:55
    at runScriptInThisContext (node:internal/vm:219:10)
    at node:internal/process/execution:451:12
    at [eval]-wrapper:6:24
    at runScriptInContext (node:internal/process/execution:449:60)
    at evalFunction (node:internal/process/execution:283:30)
    at evalTypeScript (node:internal/process/execution:295:3)
    at node:internal/main/eval_string:71:3

Node.js v24.24.0
