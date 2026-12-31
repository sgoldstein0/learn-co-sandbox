import AppKit
import CoreGraphics
import Foundation
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let marker=root.appendingPathComponent(".launch-test")
func probeUptimeSeconds() -> Double { ProcessInfo.processInfo.systemUptime }
func trial(_ name:String,_ mode:String) throws -> Bool {
 let path=root.appendingPathComponent(name+".app")
 let cfg=NSWorkspace.OpenConfiguration()
 cfg.createsNewApplicationInstance=true
 cfg.activates=true
 cfg.arguments=[mode]
 try Data().write(to:marker)
 try FileManager.default.setAttributes([.posixPermissions:0o600],ofItemAtPath:marker.path)
 var app:NSRunningApplication?
 var bad=false
 var quit=false
 var renderedAt:Double?
 var panel=false,visible=false
 var lastReport = -15.0
 let begin=probeUptimeSeconds()
 NSWorkspace.shared.openApplication(at:path,configuration:cfg){ p,err in
  app=p;bad=(err != nil || p == nil)
 }
 func log()->String { (try? String(contentsOf:marker,encoding:.utf8)) ?? "" }
 while !bad && app?.isTerminated != true && probeUptimeSeconds()-begin<1080 {
  RunLoop.current.run(until:Date().addingTimeInterval(0.1))
  if probeUptimeSeconds()-begin > lastReport+30 {
   lastReport=probeUptimeSeconds()-begin
   print("STAGE",mode,Int(lastReport),log().split(separator:"\n").last ?? "launching")
   fflush(stdout)
  }
  guard let current=app,!current.isTerminated else{continue}
  guard current.bundleURL?.resolvingSymlinksInPath().path==path.resolvingSymlinksInPath().path,
        current.bundleIdentifier=="local.test."+name else{bad=true;break}
  let wins=CGWindowListCopyWindowInfo([.optionOnScreenOnly,.excludeDesktopElements],kCGNullWindowID) as? [[String:Any]] ?? []
  for w in wins {
   guard (w[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value==current.processIdentifier,
         (w[kCGWindowLayer as String] as? NSNumber)?.intValue==0,
         let b=w[kCGWindowBounds as String] as? [String:Any],
         let x=(b["Width"] as? NSNumber)?.intValue, let y=(b["Height"] as? NSNumber)?.intValue else{continue}
   if x>=900 && y>=500 { visible=true }
   if (400...490).contains(x) && (80...180).contains(y) { panel=true }
  }
  if visible && renderedAt == nil && log().contains(" rendered\n"){renderedAt=probeUptimeSeconds()}
  if mode=="quit",let t=renderedAt,probeUptimeSeconds()-t>=1.4,!quit{
   quit=current.terminate()
   if !quit{bad=true}
  }
 }
 let text=log()
 let ends=app?.isTerminated==true && text.hasSuffix(" closed\n") && text.contains(" closing\n")
 let common = !bad && ends && text.contains(" request\n") && !text.contains(" error-")
 let result:Bool
 if mode=="cancel"{
  result=common && panel && !visible && text.contains(" cancelled\n") && !text.contains(" format\n")
 }else{
  let handoff = text.contains(" eight-programs\n") && text.contains(" clipped-ground\n") && text.contains(" format\n") && text.contains(" context\n") && text.contains(" rendered\n") && visible
  let exitOK = mode=="quit" ? (quit && text.contains(" appkit-quit\n")) : text.contains(" window-closed\n")
  result=common && handoff && exitOK && (name=="GLCheck" || panel)
 }
 print("TEST",name,mode,String(format:"%.2fs",probeUptimeSeconds()-begin),"panel",panel,"window",visible,text.replacingOccurrences(of:"\n",with:" | "),result ? "PASS" : "FAIL")
 fflush(stdout)
 if app?.isTerminated != true { exit(2) }
 return result
}
var failures=0
for (name,mode) in [("GLCheck","quit"),("GLCheck","close"),("GLCheck","quit")] {
 if try trial(name,mode) == false{failures+=1;break}
}
print("RESULT failures",failures)
exit(failures==0 ? 0 : 1)
