import fs from 'node:fs';
async function calendar(){
 if(process.argv[2])return JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query:'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',variables:{login:process.env.GITHUB_REPOSITORY_OWNER}})});
 if(!response.ok)throw Error('GitHub HTTP '+response.status);
 const body=await response.json();
 if(body.errors)throw Error(body.errors[0].message);
 return body.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays);
}
const days=await calendar();
if(days.length<350||days.some(d=>!Number.isInteger(d.contributionCount)))throw Error('Incomplete calendar');
const weeks=[];
for(const d of days){
 const dow=new Date(d.date+'T00:00:00Z').getUTCDay();
 if(!weeks.length||!dow)weeks.push(Array(7).fill(0));
 weeks.at(-1)[dow]=d.contributionCount;
}
const sum=a=>a.reduce((x,y)=>x+y,0), total=sum(weeks.flat()),active=weeks.flat().filter(Boolean).length;
const max=Math.max(1,...weeks.map(sum));
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="320" viewBox="0 0 1200 320"><title>Chennai • '+total+' contributions across '+active+' active days</title><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0c1433"/><stop offset=".52" stop-color="#523970"/><stop offset=".77" stop-color="#ff936c"/><stop offset=".78" stop-color="#202249"/><stop offset="1" stop-color="#080e22"/></linearGradient></defs>';
function rect(x,y,w,h,c){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
function text(x,y,size,c,v){s+='<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="monospace" font-size="'+size+'">'+v+'</text>'}
let seed=89;function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
rect(0,0,1200,320,'url(#sky)');
for(let i=0;i<170;i++)rect(rand(1200),rand(180),2,2,'#baa6c8');
s+='<circle cx="989" cy="59" r="26" fill="#ffdb9e"/>';
text(34,46,26,'#ffddaa','CHENNAI  /  AFTER HOURS');
text(35,76,17,'#fff2ed',total+' contributions   ·   '+active+' active days   ·   past year');
for(let x=0;x<1200;x+=13){let h=rand(50)+12;rect(x,248-h,13,h,'#493555');rect(x+3,251-h,3,2,'#ff9d74')}
const step=Math.floor(1060/weeks.length);
weeks.forEach((w,i)=>{
 const x=32+i*step,h=53+Math.round(94*Math.sqrt(sum(w)/max)),y=248-h;
 rect(x,y,step-2,h,'#111632');rect(x+2,y-4,step-7,4,'#242445');
 rect(x,y,2,h,'#34294b');
 if(i%5===2)rect(x+6,y-14,2,12,'#141735');
 w.forEach((n,j)=>rect(x+4,y+4+j*Math.floor((h-5)/7),step-10,4,n===0?'#303152':n<3?'#ed926a':n<6?'#ffcc75':'#fffac2'));
 for(let j=0;j<5;j++)rect(x+rand(8),253+rand(32),rand(13)+2,2,sum(w)?'#b87568':'#2f3562');
});
rect(0,246,1200,5,'#0b122c');
for(let i=0;i<5;i++)rect(1124-i,146+20*i,22+i*2,20,i%2?'#eb5748':'#ffe2b6');
s+='<path d="M1135 137 L844 12 L857 51Z" fill="#ffe1a0" opacity=".22"/><path d="M1116 129L1135 115L1154 129Z" fill="#11152c"/>';
rect(1122,129,26,19,'#151934');rect(1126,131,18,14,'#fff6aa');rect(1115,145,40,5,'#11132c');
for(let j=0;j<14;j++)rect(1119+rand(20),252+j*3,6+rand(16),2,'#fbb071');
text(34,304,14,'#ead6de','OLDEST   →   NEWEST     /     One building per week     ·     One lit window per active day');
fs.writeFileSync('assests/skyline.svg',s+'</svg>\n');
