// Loopback static server with an optional route for private capture previews.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export function serveGame(port=8080, previews=false) {
  const server=createServer(async (req,res)=>{
    const { pathname }=new URL(req.url,'http://127.0.0.1')
    let file=pathname==='/'?'game/index.html':'game'+pathname
    if (previews && pathname==='/contactSheet.html') file='tools/contactSheet.html'
    if (previews && /^\/[1-4]-[a-z]+\.jpg$/.test(pathname)) file='out/shots-preview'+pathname
    const types={ html:'text/html',js:'text/javascript',jpg:'image/jpeg' }
    const type=types[file.split('.').pop()]
    try {
      if(!type || !/^[a-zA-Z0-9/-]+\.[a-z]+$/.test(file)) throw Error('Invalid path')
      const bytes=await readFile(new URL('../'+file,import.meta.url))
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
      res.end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  })
  return server.listen(port,'127.0.0.1')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  serveGame().on('listening',()=>console.log('Lanternmere is at http://127.0.0.1:8080/'))
}
