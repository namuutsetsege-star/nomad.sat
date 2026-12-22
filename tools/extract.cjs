// Extract the trusted, pinned v1 archive only. The rendering code and config are never run.
const fs = require('node:fs'), vm = require('node:vm')
const [questions, app] = process.argv.slice(2).map(p => fs.readFileSync(p,'utf8'))
const data = app.slice(app.indexOf('const MATH='),app.indexOf('const LESSONS='))
const bank = app.slice(app.indexOf('const DEFQ='),app.indexOf('const MODS='))
const meta = app.slice(app.indexOf('const TOPICS='),app.indexOf('const BY='))
const ctx = {window:{}}
vm.runInNewContext([questions,data,bank,meta,'this.all={BANK,MATH,RW,READ,QUIZ,GUIDES,LINKS,PLAN,TOPICS}'].join('\n'),ctx,{timeout:3000})
process.stdout.write(JSON.stringify(ctx.all))
