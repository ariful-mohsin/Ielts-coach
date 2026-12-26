const codes=["SU","MO","TU","WE","TH","FR","SA"];
/** A calendar file with a repeating study session and an alert ten minutes before it. */
export function reminderFile(weekdays:number[],hour:number,minutes:number,today:string,lastDay:string){
  const at=(date:string,h:number,m=0)=>date.replaceAll("-","")+"T"+String(h).padStart(2,"0")+String(m).padStart(2,"0")+"00";
  let first=today;
  while(!weekdays.includes(new Date(first+"T12:00:00Z").getUTCDay()))first=new Date(Date.parse(first+"T12:00:00Z")+86400000).toISOString().slice(0,10);
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//IELTS Coach//Study plan//EN","BEGIN:VEVENT",`UID:study-plan-${first}@ielts-coach`,`DTSTAMP:${at(today,0)}Z`,`DTSTART:${at(first,hour)}`,`DURATION:PT${minutes}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${weekdays.map(d=>codes[d]).join(",")};UNTIL=${at(lastDay,23,59)}`,"SUMMARY:IELTS study session","DESCRIPTION:Open your study plan and start the first task.",
    "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-PT10M","DESCRIPTION:IELTS study session in 10 minutes","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
export function downloadFile(name:string,text:string,type:string){
  const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
