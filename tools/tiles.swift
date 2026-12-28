import AppKit
// Draw original temporary badges, never overwrite a supplied icon.
for entry in try JSONSerialization.jsonObject(with: Data(contentsOf:URL(fileURLWithPath:"sources.json"))) as! [[String:Any]] {
 guard let label=entry["badge"] as? String else {continue}
 let slug=entry["slug"] as! String
 let target=URL(fileURLWithPath:"icons/AU/"+slug+".png")
 if FileManager.default.fileExists(atPath:target.path){continue}
 let rep=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:256,pixelsHigh:256,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 NSGraphicsContext.saveGraphicsState()
 NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:rep)
 let hue=CGFloat(entry["hue"] as! Int)/360
 let ink=NSColor(calibratedHue:hue,saturation:0.54,brightness:1,alpha:1)
 let path=NSBezierPath(roundedRect:NSRect(x:6,y:6,width:244,height:244),xRadius:54,yRadius:54)
 NSGradient(starting:NSColor(calibratedHue:hue,saturation:0.72,brightness:0.43,alpha:1),ending:NSColor(calibratedWhite:0.085,alpha:1))!.draw(in:path,angle:-65)
 ink.withAlphaComponent(0.7).setStroke();path.lineWidth=3;path.stroke()
 let line=NSBezierPath();line.lineWidth=5;line.lineCapStyle = .round
 let seed=slug.utf8.reduce(0){$0+Int($1)}
 for i in 0...22{
   let x=CGFloat(40+8*i),h=CGFloat(3+17*abs(sin(Double(i)*0.46+Double(seed))*cos(Double(i)*0.17)))
   line.move(to:NSPoint(x:x,y:195-h));line.line(to:NSPoint(x:x,y:195+h))
 }
 ink.setStroke();line.stroke()
 func center(_ text:String,_ y:CGFloat,_ pt:CGFloat,_ color:NSColor){
   let a=NSAttributedString(string:text,attributes:[.font:NSFont.systemFont(ofSize:min(pt,322/CGFloat(text.count)),weight:.bold),.foregroundColor:color])
   a.draw(at:NSPoint(x:(256-a.size().width)/2,y:y))
 }
 center(label,72,label.count>4 ? 47:65,.white)
 center(entry["group"] as! String,35,18,ink)
 NSGraphicsContext.restoreGraphicsState()
 try rep.representation(using:.png,properties:[:])!.write(to:target)
}
