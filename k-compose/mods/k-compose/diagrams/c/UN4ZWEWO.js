import{a as be,b as xe,d as At,e as $t,f as Lt,g as Ft,h as Ot,i as _e,j as De,k as Se,l as Ce,m as Me,n as Ee,o as Ie,p as Wt,q as Vt,t as Ye,u as Ae}from"./YTLRYCID.js";import{m as we}from"./I2B4KAZM.js";import{p as $e}from"./RP4J57J4.js";import{x as ni}from"./I6DU6GTM.js";import{N as fe,O as he,T as me,U as ke,V as ye,W as ge,X as pe,Y as ve,Z as Te,_ as ot}from"./NZQ7QRVB.js";import{a as de,b as c,d as it}from"./3UUWFAPM.js";import{g as gt}from"./LNRRTIAB.js";import{b as wt,c as at}from"./XVZHZO4F.js";var Ve=wt((Rt,Nt)=>{(function(t,e){typeof Rt=="object"&&typeof Nt<"u"?Nt.exports=e():typeof define=="function"&&define.amd?define(e):(t=typeof globalThis<"u"?globalThis:t||self).dayjs_plugin_isoWeek=e()})(Rt,(function(){"use strict";var t="day";return function(e,a,s){var n=function(_){return _.add(4-_.isoWeekday(),t)},l=a.prototype;l.isoWeekYear=function(){return n(this).year()},l.isoWeek=function(_){if(!this.$utils().u(_))return this.add(7*(_-this.isoWeek()),t);var w,F,E,V,Y=n(this),C=(w=this.isoWeekYear(),F=this.$u,E=(F?s.utc:s)().year(w).startOf("year"),V=4-E.isoWeekday(),E.isoWeekday()>4&&(V+=7),E.add(V,t));return Y.diff(C,"week")+1},l.isoWeekday=function(_){return this.$utils().u(_)?this.day()||7:this.day(this.day()%7?_:_-7)};var k=l.startOf;l.startOf=function(_,w){var F=this.$utils(),E=!!F.u(w)||w;return F.p(_)==="isoweek"?E?this.date(this.date()-(this.isoWeekday()-1)).startOf("day"):this.date(this.date()-1-(this.isoWeekday()-1)+7).endOf("day"):k.bind(this)(_,w)}}}))});var Pe=wt((Ht,Bt)=>{(function(t,e){typeof Ht=="object"&&typeof Bt<"u"?Bt.exports=e():typeof define=="function"&&define.amd?define(e):(t=typeof globalThis<"u"?globalThis:t||self).dayjs_plugin_customParseFormat=e()})(Ht,(function(){"use strict";var t={LTS:"h:mm:ss A",LT:"h:mm A",L:"MM/DD/YYYY",LL:"MMMM D, YYYY",LLL:"MMMM D, YYYY h:mm A",LLLL:"dddd, MMMM D, YYYY h:mm A"},e=/(\[[^[]*\])|([-_:/.,()\s]+)|(A|a|Q|YYYY|YY?|ww?|MM?M?M?|Do|DD?|hh?|HH?|mm?|ss?|S{1,3}|z|ZZ?)/g,a=/\d/,s=/\d\d/,n=/\d\d?/,l=/\d*[^-_:/,()\s\d]+/,k={},_=function(x){return(x=+x)+(x>68?1900:2e3)},w=function(x){return function(y){this[x]=+y}},F=[/[+-]\d\d:?(\d\d)?|Z/,function(x){(this.zone||(this.zone={})).offset=(function(y){if(!y||y==="Z")return 0;var W=y.match(/([+-]|\d\d)/g),A=60*W[1]+(+W[2]||0);return A===0?0:W[0]==="+"?-A:A})(x)}],E=function(x){var y=k[x];return y&&(y.indexOf?y:y.s.concat(y.f))},V=function(x,y){var W,A=k.meridiem;if(A){for(var N=1;N<=24;N+=1)if(x.indexOf(A(N,0,y))>-1){W=N>12;break}}else W=x===(y?"pm":"PM");return W},Y={A:[l,function(x){this.afternoon=V(x,!1)}],a:[l,function(x){this.afternoon=V(x,!0)}],Q:[a,function(x){this.month=3*(x-1)+1}],S:[a,function(x){this.milliseconds=100*+x}],SS:[s,function(x){this.milliseconds=10*+x}],SSS:[/\d{3}/,function(x){this.milliseconds=+x}],s:[n,w("seconds")],ss:[n,w("seconds")],m:[n,w("minutes")],mm:[n,w("minutes")],H:[n,w("hours")],h:[n,w("hours")],HH:[n,w("hours")],hh:[n,w("hours")],D:[n,w("day")],DD:[s,w("day")],Do:[l,function(x){var y=k.ordinal,W=x.match(/\d+/);if(this.day=W[0],y)for(var A=1;A<=31;A+=1)y(A).replace(/\[|\]/g,"")===x&&(this.day=A)}],w:[n,w("week")],ww:[s,w("week")],M:[n,w("month")],MM:[s,w("month")],MMM:[l,function(x){var y=E("months"),W=(E("monthsShort")||y.map((function(A){return A.slice(0,3)}))).indexOf(x)+1;if(W<1)throw new Error;this.month=W%12||W}],MMMM:[l,function(x){var y=E("months").indexOf(x)+1;if(y<1)throw new Error;this.month=y%12||y}],Y:[/[+-]?\d+/,w("year")],YY:[s,function(x){this.year=_(x)}],YYYY:[/\d{4}/,w("year")],Z:F,ZZ:F};function C(x){var y,W;y=x,W=k&&k.formats;for(var A=(x=y.replace(/(\[[^\]]+])|(LTS?|l{1,4}|L{1,4})/g,(function($,f,p){var v=p&&p.toUpperCase();return f||W[p]||t[p]||W[v].replace(/(\[[^\]]+])|(MMMM|MM|DD|dddd)/g,(function(g,b,o){return b||o.slice(1)}))}))).match(e),N=A.length,H=0;H<N;H+=1){var I=A[H],T=Y[I],u=T&&T[0],M=T&&T[1];A[H]=M?{regex:u,parser:M}:I.replace(/^\[|\]$/g,"")}return function($){for(var f={},p=0,v=0;p<N;p+=1){var g=A[p];if(typeof g=="string")v+=g.length;else{var b=g.regex,o=g.parser,d=$.slice(v),h=b.exec(d)[0];o.call(f,h),$=$.replace(h,"")}}return(function(m){var D=m.afternoon;if(D!==void 0){var r=m.hours;D?r<12&&(m.hours+=12):r===12&&(m.hours=0),delete m.afternoon}})(f),f}}return function(x,y,W){W.p.customParseFormat=!0,x&&x.parseTwoDigitYear&&(_=x.parseTwoDigitYear);var A=y.prototype,N=A.parse;A.parse=function(H){var I=H.date,T=H.utc,u=H.args;this.$u=T;var M=u[1];if(typeof M=="string"){var $=u[2]===!0,f=u[3]===!0,p=$||f,v=u[2];f&&(v=u[2]),k=this.$locale(),!$&&v&&(k=W.Ls[v]),this.$d=(function(d,h,m,D){try{if(["x","X"].indexOf(h)>-1)return new Date((h==="X"?1e3:1)*d);var r=C(h)(d),z=r.year,i=r.month,S=r.day,P=r.hours,L=r.minutes,O=r.seconds,j=r.milliseconds,R=r.zone,B=r.week,U=new Date,rt=S||(z||i?1:U.getDate()),nt=z||U.getFullYear(),lt=0;z&&!i||(lt=i>0?i-1:U.getMonth());var ut,dt=P||0,G=L||0,st=O||0,K=j||0;return R?new Date(Date.UTC(nt,lt,rt,dt,G,st,K+60*R.offset*1e3)):m?new Date(Date.UTC(nt,lt,rt,dt,G,st,K)):(ut=new Date(nt,lt,rt,dt,G,st,K),B&&(ut=D(ut).week(B).toDate()),ut)}catch{return new Date("")}})(I,M,T,W),this.init(),v&&v!==!0&&(this.$L=this.locale(v).$L),p&&I!=this.format(M)&&(this.$d=new Date("")),k={}}else if(M instanceof Array)for(var g=M.length,b=1;b<=g;b+=1){u[1]=M[b-1];var o=W.apply(this,u);if(o.isValid()){this.$d=o.$d,this.$L=o.$L,this.init();break}b===g&&(this.$d=new Date(""))}else N.call(this,H)}}}))});var ze=wt((jt,Gt)=>{(function(t,e){typeof jt=="object"&&typeof Gt<"u"?Gt.exports=e():typeof define=="function"&&define.amd?define(e):(t=typeof globalThis<"u"?globalThis:t||self).dayjs_plugin_advancedFormat=e()})(jt,(function(){"use strict";return function(t,e){var a=e.prototype,s=a.format;a.format=function(n){var l=this,k=this.$locale();if(!this.isValid())return s.bind(this)(n);var _=this.$utils(),w=(n||"YYYY-MM-DDTHH:mm:ssZ").replace(/\[([^\]]+)]|Q|wo|ww|w|WW|W|zzz|z|gggg|GGGG|Do|X|x|k{1,2}|S/g,(function(F){switch(F){case"Q":return Math.ceil((l.$M+1)/3);case"Do":return k.ordinal(l.$D);case"gggg":return l.weekYear();case"GGGG":return l.isoWeekYear();case"wo":return k.ordinal(l.week(),"W");case"w":case"ww":return _.s(l.week(),F==="w"?1:2,"0");case"W":case"WW":return _.s(l.isoWeek(),F==="W"?1:2,"0");case"k":case"kk":return _.s(String(l.$H===0?24:l.$H),F==="k"?1:2,"0");case"X":return Math.floor(l.$d.getTime()/1e3);case"x":return l.$d.getTime();case"z":return"["+l.offsetName()+"]";case"zzz":return"["+l.offsetName("long")+"]";default:return F}}));return s.bind(this)(w)}}}))});var Re=wt((Xt,Ut)=>{(function(t,e){typeof Xt=="object"&&typeof Ut<"u"?Ut.exports=e():typeof define=="function"&&define.amd?define(e):(t=typeof globalThis<"u"?globalThis:t||self).dayjs_plugin_duration=e()})(Xt,(function(){"use strict";var t,e,a=1e3,s=6e4,n=36e5,l=864e5,k=31536e6,_=2628e6,w=/^(-|\+)?P(?:([-+]?[0-9,.]*)Y)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)W)?(?:([-+]?[0-9,.]*)D)?(?:T(?:([-+]?[0-9,.]*)H)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)S)?)?$/,F=/\[([^\]]+)]|YYYY|YY|Y|M{1,2}|D{1,2}|H{1,2}|m{1,2}|s{1,2}|SSS/g,E={years:k,months:_,days:l,hours:n,minutes:s,seconds:a,milliseconds:1,weeks:6048e5},V=function(I){return I instanceof N},Y=function(I,T,u){return new N(I,u,T.$l)},C=function(I){return e.p(I)+"s"},x=function(I){return I<0},y=function(I){return x(I)?Math.ceil(I):Math.floor(I)},W=function(I){return Math.abs(I)},A=function(I,T){return I?x(I)?{negative:!0,format:""+W(I)+T}:{negative:!1,format:""+I+T}:{negative:!1,format:""}},N=(function(){function I(u,M,$){var f=this;if(this.$d={},this.$l=$,u===void 0&&(this.$ms=0,this.parseFromMilliseconds()),M)return Y(u*E[C(M)],this);if(typeof u=="number")return this.$ms=u,this.parseFromMilliseconds(),this;if(typeof u=="object")return Object.keys(u).forEach((function(g){f.$d[C(g)]=u[g]})),this.calMilliseconds(),this;if(typeof u=="string"){var p=u.match(w);if(p){var v=p.slice(2).map((function(g){return g!=null?Number(g):0}));return this.$d.years=v[0],this.$d.months=v[1],this.$d.weeks=v[2],this.$d.days=v[3],this.$d.hours=v[4],this.$d.minutes=v[5],this.$d.seconds=v[6],this.calMilliseconds(),this}}return this}var T=I.prototype;return T.calMilliseconds=function(){var u=this;this.$ms=Object.keys(this.$d).reduce((function(M,$){return M+(u.$d[$]||0)*E[$]}),0)},T.parseFromMilliseconds=function(){var u=this.$ms;this.$d.years=y(u/k),u%=k,this.$d.months=y(u/_),u%=_,this.$d.days=y(u/l),u%=l,this.$d.hours=y(u/n),u%=n,this.$d.minutes=y(u/s),u%=s,this.$d.seconds=y(u/a),u%=a,this.$d.milliseconds=u},T.toISOString=function(){var u=A(this.$d.years,"Y"),M=A(this.$d.months,"M"),$=+this.$d.days||0;this.$d.weeks&&($+=7*this.$d.weeks);var f=A($,"D"),p=A(this.$d.hours,"H"),v=A(this.$d.minutes,"M"),g=this.$d.seconds||0;this.$d.milliseconds&&(g+=this.$d.milliseconds/1e3,g=Math.round(1e3*g)/1e3);var b=A(g,"S"),o=u.negative||M.negative||f.negative||p.negative||v.negative||b.negative,d=p.format||v.format||b.format?"T":"",h=(o?"-":"")+"P"+u.format+M.format+f.format+d+p.format+v.format+b.format;return h==="P"||h==="-P"?"P0D":h},T.toJSON=function(){return this.toISOString()},T.format=function(u){var M=u||"YYYY-MM-DDTHH:mm:ss",$={Y:this.$d.years,YY:e.s(this.$d.years,2,"0"),YYYY:e.s(this.$d.years,4,"0"),M:this.$d.months,MM:e.s(this.$d.months,2,"0"),D:this.$d.days,DD:e.s(this.$d.days,2,"0"),H:this.$d.hours,HH:e.s(this.$d.hours,2,"0"),m:this.$d.minutes,mm:e.s(this.$d.minutes,2,"0"),s:this.$d.seconds,ss:e.s(this.$d.seconds,2,"0"),SSS:e.s(this.$d.milliseconds,3,"0")};return M.replace(F,(function(f,p){return p||String($[f])}))},T.as=function(u){return this.$ms/E[C(u)]},T.get=function(u){var M=this.$ms,$=C(u);return $==="milliseconds"?M%=1e3:M=$==="weeks"?y(M/E[$]):this.$d[$],M||0},T.add=function(u,M,$){var f;return f=M?u*E[C(M)]:V(u)?u.$ms:Y(u,this).$ms,Y(this.$ms+f*($?-1:1),this)},T.subtract=function(u,M){return this.add(u,M,!0)},T.locale=function(u){var M=this.clone();return M.$l=u,M},T.clone=function(){return Y(this.$ms,this)},T.humanize=function(u){return t().add(this.$ms,"ms").locale(this.$l).fromNow(!u)},T.valueOf=function(){return this.asMilliseconds()},T.milliseconds=function(){return this.get("milliseconds")},T.asMilliseconds=function(){return this.as("milliseconds")},T.seconds=function(){return this.get("seconds")},T.asSeconds=function(){return this.as("seconds")},T.minutes=function(){return this.get("minutes")},T.asMinutes=function(){return this.as("minutes")},T.hours=function(){return this.get("hours")},T.asHours=function(){return this.as("hours")},T.days=function(){return this.get("days")},T.asDays=function(){return this.as("days")},T.weeks=function(){return this.get("weeks")},T.asWeeks=function(){return this.as("weeks")},T.months=function(){return this.get("months")},T.asMonths=function(){return this.as("months")},T.years=function(){return this.get("years")},T.asYears=function(){return this.as("years")},I})(),H=function(I,T,u){return I.add(T.years()*u,"y").add(T.months()*u,"M").add(T.days()*u,"d").add(T.hours()*u,"h").add(T.minutes()*u,"m").add(T.seconds()*u,"s").add(T.milliseconds()*u,"ms")};return function(I,T,u){t=u,e=u().$utils(),u.duration=function(f,p){var v=u.locale();return Y(f,{$l:v},p)},u.isDuration=V;var M=T.prototype.add,$=T.prototype.subtract;T.prototype.add=function(f,p){return V(f)?H(this,f,1):M.bind(this)(f,p)},T.prototype.subtract=function(f,p){return V(f)?H(this,f,-1):$.bind(this)(f,p)}}}))});function si(t){return t}var Dt=1,Pt=2,zt=3,_t=4,Le=1e-6;function ai(t){return"translate("+t+",0)"}function oi(t){return"translate(0,"+t+")"}function ci(t){return e=>+t(e)}function li(t,e){return e=Math.max(0,t.bandwidth()-e*2)/2,t.round()&&(e=Math.round(e)),a=>+t(a)+e}function ui(){return!this.__axis}function Fe(t,e){var a=[],s=null,n=null,l=6,k=6,_=3,w=typeof window<"u"&&window.devicePixelRatio>1?0:.5,F=t===Dt||t===_t?-1:1,E=t===_t||t===Pt?"x":"y",V=t===Dt||t===zt?ai:oi;function Y(C){var x=s??(e.ticks?e.ticks.apply(e,a):e.domain()),y=n??(e.tickFormat?e.tickFormat.apply(e,a):si),W=Math.max(l,0)+_,A=e.range(),N=+A[0]+w,H=+A[A.length-1]+w,I=(e.bandwidth?li:ci)(e.copy(),w),T=C.selection?C.selection():C,u=T.selectAll(".domain").data([null]),M=T.selectAll(".tick").data(x,e).order(),$=M.exit(),f=M.enter().append("g").attr("class","tick"),p=M.select("line"),v=M.select("text");u=u.merge(u.enter().insert("path",".tick").attr("class","domain").attr("stroke","currentColor")),M=M.merge(f),p=p.merge(f.append("line").attr("stroke","currentColor").attr(E+"2",F*l)),v=v.merge(f.append("text").attr("fill","currentColor").attr(E,F*W).attr("dy",t===Dt?"0em":t===zt?"0.71em":"0.32em")),C!==T&&(u=u.transition(C),M=M.transition(C),p=p.transition(C),v=v.transition(C),$=$.transition(C).attr("opacity",Le).attr("transform",function(g){return isFinite(g=I(g))?V(g+w):this.getAttribute("transform")}),f.attr("opacity",Le).attr("transform",function(g){var b=this.parentNode.__axis;return V((b&&isFinite(b=b(g))?b:I(g))+w)})),$.remove(),u.attr("d",t===_t||t===Pt?k?"M"+F*k+","+N+"H"+w+"V"+H+"H"+F*k:"M"+w+","+N+"V"+H:k?"M"+N+","+F*k+"V"+w+"H"+H+"V"+F*k:"M"+N+","+w+"H"+H),M.attr("opacity",1).attr("transform",function(g){return V(I(g)+w)}),p.attr(E+"2",F*l),v.attr(E,F*W).text(y),T.filter(ui).attr("fill","none").attr("font-size",10).attr("font-family","sans-serif").attr("text-anchor",t===Pt?"start":t===_t?"end":"middle"),T.each(function(){this.__axis=I})}return Y.scale=function(C){return arguments.length?(e=C,Y):e},Y.ticks=function(){return a=Array.from(arguments),Y},Y.tickArguments=function(C){return arguments.length?(a=C==null?[]:Array.from(C),Y):a.slice()},Y.tickValues=function(C){return arguments.length?(s=C==null?null:Array.from(C),Y):s&&s.slice()},Y.tickFormat=function(C){return arguments.length?(n=C,Y):n},Y.tickSize=function(C){return arguments.length?(l=k=+C,Y):l},Y.tickSizeInner=function(C){return arguments.length?(l=+C,Y):l},Y.tickSizeOuter=function(C){return arguments.length?(k=+C,Y):k},Y.tickPadding=function(C){return arguments.length?(_=+C,Y):_},Y.offset=function(C){return arguments.length?(w=+C,Y):w},Y}function Oe(t){return Fe(Dt,t)}function We(t){return Fe(zt,t)}var je=at(ni(),1),Q=at(de(),1),Ge=at(Ve(),1),Xe=at(Pe(),1),Ue=at(ze(),1),mt=at(de(),1),ri=at(Re(),1);var Zt=(function(){var t=c(function(b,o,d,h){for(d=d||{},h=b.length;h--;d[b[h]]=o);return d},"o"),e=[6,8,10,12,13,14,15,16,17,18,20,21,22,23,24,25,26,27,28,29,30,31,33,35,36,38,40],a=[1,26],s=[1,27],n=[1,28],l=[1,29],k=[1,30],_=[1,31],w=[1,32],F=[1,33],E=[1,34],V=[1,9],Y=[1,10],C=[1,11],x=[1,12],y=[1,13],W=[1,14],A=[1,15],N=[1,16],H=[1,19],I=[1,20],T=[1,21],u=[1,22],M=[1,23],$=[1,25],f=[1,35],p={trace:c(function(){},"trace"),yy:{},symbols_:{error:2,start:3,gantt:4,document:5,EOF:6,line:7,SPACE:8,statement:9,NL:10,weekday:11,weekday_monday:12,weekday_tuesday:13,weekday_wednesday:14,weekday_thursday:15,weekday_friday:16,weekday_saturday:17,weekday_sunday:18,weekend:19,weekend_friday:20,weekend_saturday:21,dateFormat:22,inclusiveEndDates:23,topAxis:24,axisFormat:25,tickInterval:26,excludes:27,includes:28,todayMarker:29,title:30,acc_title:31,acc_title_value:32,acc_descr:33,acc_descr_value:34,acc_descr_multiline_value:35,section:36,clickStatement:37,taskTxt:38,taskData:39,click:40,callbackname:41,callbackargs:42,href:43,clickStatementDebug:44,$accept:0,$end:1},terminals_:{2:"error",4:"gantt",6:"EOF",8:"SPACE",10:"NL",12:"weekday_monday",13:"weekday_tuesday",14:"weekday_wednesday",15:"weekday_thursday",16:"weekday_friday",17:"weekday_saturday",18:"weekday_sunday",20:"weekend_friday",21:"weekend_saturday",22:"dateFormat",23:"inclusiveEndDates",24:"topAxis",25:"axisFormat",26:"tickInterval",27:"excludes",28:"includes",29:"todayMarker",30:"title",31:"acc_title",32:"acc_title_value",33:"acc_descr",34:"acc_descr_value",35:"acc_descr_multiline_value",36:"section",38:"taskTxt",39:"taskData",40:"click",41:"callbackname",42:"callbackargs",43:"href"},productions_:[0,[3,3],[5,0],[5,2],[7,2],[7,1],[7,1],[7,1],[11,1],[11,1],[11,1],[11,1],[11,1],[11,1],[11,1],[19,1],[19,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,2],[9,2],[9,1],[9,1],[9,1],[9,2],[37,2],[37,3],[37,3],[37,4],[37,3],[37,4],[37,2],[44,2],[44,3],[44,3],[44,4],[44,3],[44,4],[44,2]],performAction:c(function(o,d,h,m,D,r,z){var i=r.length-1;switch(D){case 1:return r[i-1];case 2:this.$=[];break;case 3:r[i-1].push(r[i]),this.$=r[i-1];break;case 4:case 5:this.$=r[i];break;case 6:case 7:this.$=[];break;case 8:m.setWeekday("monday");break;case 9:m.setWeekday("tuesday");break;case 10:m.setWeekday("wednesday");break;case 11:m.setWeekday("thursday");break;case 12:m.setWeekday("friday");break;case 13:m.setWeekday("saturday");break;case 14:m.setWeekday("sunday");break;case 15:m.setWeekend("friday");break;case 16:m.setWeekend("saturday");break;case 17:m.setDateFormat(r[i].substr(11)),this.$=r[i].substr(11);break;case 18:m.enableInclusiveEndDates(),this.$=r[i].substr(18);break;case 19:m.TopAxis(),this.$=r[i].substr(8);break;case 20:m.setAxisFormat(r[i].substr(11)),this.$=r[i].substr(11);break;case 21:m.setTickInterval(r[i].substr(13)),this.$=r[i].substr(13);break;case 22:m.setExcludes(r[i].substr(9)),this.$=r[i].substr(9);break;case 23:m.setIncludes(r[i].substr(9)),this.$=r[i].substr(9);break;case 24:m.setTodayMarker(r[i].substr(12)),this.$=r[i].substr(12);break;case 27:m.setDiagramTitle(r[i].substr(6)),this.$=r[i].substr(6);break;case 28:this.$=r[i].trim(),m.setAccTitle(this.$);break;case 29:case 30:this.$=r[i].trim(),m.setAccDescription(this.$);break;case 31:m.addSection(r[i].substr(8)),this.$=r[i].substr(8);break;case 33:m.addTask(r[i-1],r[i]),this.$="task";break;case 34:this.$=r[i-1],m.setClickEvent(r[i-1],r[i],null);break;case 35:this.$=r[i-2],m.setClickEvent(r[i-2],r[i-1],r[i]);break;case 36:this.$=r[i-2],m.setClickEvent(r[i-2],r[i-1],null),m.setLink(r[i-2],r[i]);break;case 37:this.$=r[i-3],m.setClickEvent(r[i-3],r[i-2],r[i-1]),m.setLink(r[i-3],r[i]);break;case 38:this.$=r[i-2],m.setClickEvent(r[i-2],r[i],null),m.setLink(r[i-2],r[i-1]);break;case 39:this.$=r[i-3],m.setClickEvent(r[i-3],r[i-1],r[i]),m.setLink(r[i-3],r[i-2]);break;case 40:this.$=r[i-1],m.setLink(r[i-1],r[i]);break;case 41:case 47:this.$=r[i-1]+" "+r[i];break;case 42:case 43:case 45:this.$=r[i-2]+" "+r[i-1]+" "+r[i];break;case 44:case 46:this.$=r[i-3]+" "+r[i-2]+" "+r[i-1]+" "+r[i];break}},"anonymous"),table:[{3:1,4:[1,2]},{1:[3]},t(e,[2,2],{5:3}),{6:[1,4],7:5,8:[1,6],9:7,10:[1,8],11:17,12:a,13:s,14:n,15:l,16:k,17:_,18:w,19:18,20:F,21:E,22:V,23:Y,24:C,25:x,26:y,27:W,28:A,29:N,30:H,31:I,33:T,35:u,36:M,37:24,38:$,40:f},t(e,[2,7],{1:[2,1]}),t(e,[2,3]),{9:36,11:17,12:a,13:s,14:n,15:l,16:k,17:_,18:w,19:18,20:F,21:E,22:V,23:Y,24:C,25:x,26:y,27:W,28:A,29:N,30:H,31:I,33:T,35:u,36:M,37:24,38:$,40:f},t(e,[2,5]),t(e,[2,6]),t(e,[2,17]),t(e,[2,18]),t(e,[2,19]),t(e,[2,20]),t(e,[2,21]),t(e,[2,22]),t(e,[2,23]),t(e,[2,24]),t(e,[2,25]),t(e,[2,26]),t(e,[2,27]),{32:[1,37]},{34:[1,38]},t(e,[2,30]),t(e,[2,31]),t(e,[2,32]),{39:[1,39]},t(e,[2,8]),t(e,[2,9]),t(e,[2,10]),t(e,[2,11]),t(e,[2,12]),t(e,[2,13]),t(e,[2,14]),t(e,[2,15]),t(e,[2,16]),{41:[1,40],43:[1,41]},t(e,[2,4]),t(e,[2,28]),t(e,[2,29]),t(e,[2,33]),t(e,[2,34],{42:[1,42],43:[1,43]}),t(e,[2,40],{41:[1,44]}),t(e,[2,35],{43:[1,45]}),t(e,[2,36]),t(e,[2,38],{42:[1,46]}),t(e,[2,37]),t(e,[2,39])],defaultActions:{},parseError:c(function(o,d){if(d.recoverable)this.trace(o);else{var h=new Error(o);throw h.hash=d,h}},"parseError"),parse:c(function(o){var d=this,h=[0],m=[],D=[null],r=[],z=this.table,i="",S=0,P=0,L=0,O=2,j=1,R=r.slice.call(arguments,1),B=Object.create(this.lexer),U={yy:{}};for(var rt in this.yy)Object.prototype.hasOwnProperty.call(this.yy,rt)&&(U.yy[rt]=this.yy[rt]);B.setInput(o,U.yy),U.yy.lexer=B,U.yy.parser=this,typeof B.yylloc>"u"&&(B.yylloc={});var nt=B.yylloc;r.push(nt);var lt=B.options&&B.options.ranges;typeof U.yy.parseError=="function"?this.parseError=U.yy.parseError:this.parseError=Object.getPrototypeOf(this).parseError;function ut(Z){h.length=h.length-2*Z,D.length=D.length-Z,r.length=r.length-Z}c(ut,"popStack");function dt(){var Z;return Z=m.pop()||B.lex()||j,typeof Z!="number"&&(Z instanceof Array&&(m=Z,Z=m.pop()),Z=d.symbols_[Z]||Z),Z}c(dt,"lex");for(var G,st,K,q,er,It,ft={},bt,tt,ue,xt;;){if(K=h[h.length-1],this.defaultActions[K]?q=this.defaultActions[K]:((G===null||typeof G>"u")&&(G=dt()),q=z[K]&&z[K][G]),typeof q>"u"||!q.length||!q[0]){var Yt="";xt=[];for(bt in z[K])this.terminals_[bt]&&bt>O&&xt.push("'"+this.terminals_[bt]+"'");B.showPosition?Yt="Parse error on line "+(S+1)+`:
`+B.showPosition()+`
Expecting `+xt.join(", ")+", got '"+(this.terminals_[G]||G)+"'":Yt="Parse error on line "+(S+1)+": Unexpected "+(G==j?"end of input":"'"+(this.terminals_[G]||G)+"'"),this.parseError(Yt,{text:B.match,token:this.terminals_[G]||G,line:B.yylineno,loc:nt,expected:xt})}if(q[0]instanceof Array&&q.length>1)throw new Error("Parse Error: multiple actions possible at state: "+K+", token: "+G);switch(q[0]){case 1:h.push(G),D.push(B.yytext),r.push(B.yylloc),h.push(q[1]),G=null,st?(G=st,st=null):(P=B.yyleng,i=B.yytext,S=B.yylineno,nt=B.yylloc,L>0&&L--);break;case 2:if(tt=this.productions_[q[1]][1],ft.$=D[D.length-tt],ft._$={first_line:r[r.length-(tt||1)].first_line,last_line:r[r.length-1].last_line,first_column:r[r.length-(tt||1)].first_column,last_column:r[r.length-1].last_column},lt&&(ft._$.range=[r[r.length-(tt||1)].range[0],r[r.length-1].range[1]]),It=this.performAction.apply(ft,[i,P,S,U.yy,q[1],D,r].concat(R)),typeof It<"u")return It;tt&&(h=h.slice(0,-1*tt*2),D=D.slice(0,-1*tt),r=r.slice(0,-1*tt)),h.push(this.productions_[q[1]][0]),D.push(ft.$),r.push(ft._$),ue=z[h[h.length-2]][h[h.length-1]],h.push(ue);break;case 3:return!0}}return!0},"parse")},v=(function(){var b={EOF:1,parseError:c(function(d,h){if(this.yy.parser)this.yy.parser.parseError(d,h);else throw new Error(d)},"parseError"),setInput:c(function(o,d){return this.yy=d||this.yy||{},this._input=o,this._more=this._backtrack=this.done=!1,this.yylineno=this.yyleng=0,this.yytext=this.matched=this.match="",this.conditionStack=["INITIAL"],this.yylloc={first_line:1,first_column:0,last_line:1,last_column:0},this.options.ranges&&(this.yylloc.range=[0,0]),this.offset=0,this},"setInput"),input:c(function(){var o=this._input[0];this.yytext+=o,this.yyleng++,this.offset++,this.match+=o,this.matched+=o;var d=o.match(/(?:\r\n?|\n).*/g);return d?(this.yylineno++,this.yylloc.last_line++):this.yylloc.last_column++,this.options.ranges&&this.yylloc.range[1]++,this._input=this._input.slice(1),o},"input"),unput:c(function(o){var d=o.length,h=o.split(/(?:\r\n?|\n)/g);this._input=o+this._input,this.yytext=this.yytext.substr(0,this.yytext.length-d),this.offset-=d;var m=this.match.split(/(?:\r\n?|\n)/g);this.match=this.match.substr(0,this.match.length-1),this.matched=this.matched.substr(0,this.matched.length-1),h.length-1&&(this.yylineno-=h.length-1);var D=this.yylloc.range;return this.yylloc={first_line:this.yylloc.first_line,last_line:this.yylineno+1,first_column:this.yylloc.first_column,last_column:h?(h.length===m.length?this.yylloc.first_column:0)+m[m.length-h.length].length-h[0].length:this.yylloc.first_column-d},this.options.ranges&&(this.yylloc.range=[D[0],D[0]+this.yyleng-d]),this.yyleng=this.yytext.length,this},"unput"),more:c(function(){return this._more=!0,this},"more"),reject:c(function(){if(this.options.backtrack_lexer)this._backtrack=!0;else return this.parseError("Lexical error on line "+(this.yylineno+1)+`. You can only invoke reject() in the lexer when the lexer is of the backtracking persuasion (options.backtrack_lexer = true).
`+this.showPosition(),{text:"",token:null,line:this.yylineno});return this},"reject"),less:c(function(o){this.unput(this.match.slice(o))},"less"),pastInput:c(function(){var o=this.matched.substr(0,this.matched.length-this.match.length);return(o.length>20?"...":"")+o.substr(-20).replace(/\n/g,"")},"pastInput"),upcomingInput:c(function(){var o=this.match;return o.length<20&&(o+=this._input.substr(0,20-o.length)),(o.substr(0,20)+(o.length>20?"...":"")).replace(/\n/g,"")},"upcomingInput"),showPosition:c(function(){var o=this.pastInput(),d=new Array(o.length+1).join("-");return o+this.upcomingInput()+`
`+d+"^"},"showPosition"),test_match:c(function(o,d){var h,m,D;if(this.options.backtrack_lexer&&(D={yylineno:this.yylineno,yylloc:{first_line:this.yylloc.first_line,last_line:this.last_line,first_column:this.yylloc.first_column,last_column:this.yylloc.last_column},yytext:this.yytext,match:this.match,matches:this.matches,matched:this.matched,yyleng:this.yyleng,offset:this.offset,_more:this._more,_input:this._input,yy:this.yy,conditionStack:this.conditionStack.slice(0),done:this.done},this.options.ranges&&(D.yylloc.range=this.yylloc.range.slice(0))),m=o[0].match(/(?:\r\n?|\n).*/g),m&&(this.yylineno+=m.length),this.yylloc={first_line:this.yylloc.last_line,last_line:this.yylineno+1,first_column:this.yylloc.last_column,last_column:m?m[m.length-1].length-m[m.length-1].match(/\r?\n?/)[0].length:this.yylloc.last_column+o[0].length},this.yytext+=o[0],this.match+=o[0],this.matches=o,this.yyleng=this.yytext.length,this.options.ranges&&(this.yylloc.range=[this.offset,this.offset+=this.yyleng]),this._more=!1,this._backtrack=!1,this._input=this._input.slice(o[0].length),this.matched+=o[0],h=this.performAction.call(this,this.yy,this,d,this.conditionStack[this.conditionStack.length-1]),this.done&&this._input&&(this.done=!1),h)return h;if(this._backtrack){for(var r in D)this[r]=D[r];return!1}return!1},"test_match"),next:c(function(){if(this.done)return this.EOF;this._input||(this.done=!0);var o,d,h,m;this._more||(this.yytext="",this.match="");for(var D=this._currentRules(),r=0;r<D.length;r++)if(h=this._input.match(this.rules[D[r]]),h&&(!d||h[0].length>d[0].length)){if(d=h,m=r,this.options.backtrack_lexer){if(o=this.test_match(h,D[r]),o!==!1)return o;if(this._backtrack){d=!1;continue}else return!1}else if(!this.options.flex)break}return d?(o=this.test_match(d,D[m]),o!==!1?o:!1):this._input===""?this.EOF:this.parseError("Lexical error on line "+(this.yylineno+1)+`. Unrecognized text.
`+this.showPosition(),{text:"",token:null,line:this.yylineno})},"next"),lex:c(function(){var d=this.next();return d||this.lex()},"lex"),begin:c(function(d){this.conditionStack.push(d)},"begin"),popState:c(function(){var d=this.conditionStack.length-1;return d>0?this.conditionStack.pop():this.conditionStack[0]},"popState"),_currentRules:c(function(){return this.conditionStack.length&&this.conditionStack[this.conditionStack.length-1]?this.conditions[this.conditionStack[this.conditionStack.length-1]].rules:this.conditions.INITIAL.rules},"_currentRules"),topState:c(function(d){return d=this.conditionStack.length-1-Math.abs(d||0),d>=0?this.conditionStack[d]:"INITIAL"},"topState"),pushState:c(function(d){this.begin(d)},"pushState"),stateStackSize:c(function(){return this.conditionStack.length},"stateStackSize"),options:{"case-insensitive":!0},performAction:c(function(d,h,m,D){var r=D;switch(m){case 0:return this.begin("open_directive"),"open_directive";break;case 1:return this.begin("acc_title"),31;break;case 2:return this.popState(),"acc_title_value";break;case 3:return this.begin("acc_descr"),33;break;case 4:return this.popState(),"acc_descr_value";break;case 5:this.begin("acc_descr_multiline");break;case 6:this.popState();break;case 7:return"acc_descr_multiline_value";case 8:break;case 9:break;case 10:break;case 11:return 10;case 12:break;case 13:break;case 14:this.begin("href");break;case 15:this.popState();break;case 16:return 43;case 17:this.begin("callbackname");break;case 18:this.popState();break;case 19:this.popState(),this.begin("callbackargs");break;case 20:return 41;case 21:this.popState();break;case 22:return 42;case 23:this.begin("click");break;case 24:this.popState();break;case 25:return 40;case 26:return 4;case 27:return 22;case 28:return 23;case 29:return 24;case 30:return 25;case 31:return 26;case 32:return 28;case 33:return 27;case 34:return 29;case 35:return 12;case 36:return 13;case 37:return 14;case 38:return 15;case 39:return 16;case 40:return 17;case 41:return 18;case 42:return 20;case 43:return 21;case 44:return"date";case 45:return 30;case 46:return"accDescription";case 47:return 36;case 48:return 38;case 49:return 39;case 50:return":";case 51:return 6;case 52:return"INVALID"}},"anonymous"),rules:[/^(?:%%\{)/i,/^(?:accTitle\s*:\s*)/i,/^(?:(?!\n||)*[^\n]*)/i,/^(?:accDescr\s*:\s*)/i,/^(?:(?!\n||)*[^\n]*)/i,/^(?:accDescr\s*\{\s*)/i,/^(?:[\}])/i,/^(?:[^\}]*)/i,/^(?:%%(?!\{)*[^\n]*)/i,/^(?:[^\}]%%*[^\n]*)/i,/^(?:%%*[^\n]*[\n]*)/i,/^(?:[\n]+)/i,/^(?:\s+)/i,/^(?:%[^\n]*)/i,/^(?:href[\s]+["])/i,/^(?:["])/i,/^(?:[^"]*)/i,/^(?:call[\s]+)/i,/^(?:\([\s]*\))/i,/^(?:\()/i,/^(?:[^(]*)/i,/^(?:\))/i,/^(?:[^)]*)/i,/^(?:click[\s]+)/i,/^(?:[\s\n])/i,/^(?:[^\s\n]*)/i,/^(?:gantt\b)/i,/^(?:dateFormat\s[^#\n;]+)/i,/^(?:inclusiveEndDates\b)/i,/^(?:topAxis\b)/i,/^(?:axisFormat\s[^#\n;]+)/i,/^(?:tickInterval\s[^#\n;]+)/i,/^(?:includes\s[^#\n;]+)/i,/^(?:excludes\s[^#\n;]+)/i,/^(?:todayMarker\s[^\n;]+)/i,/^(?:weekday\s+monday\b)/i,/^(?:weekday\s+tuesday\b)/i,/^(?:weekday\s+wednesday\b)/i,/^(?:weekday\s+thursday\b)/i,/^(?:weekday\s+friday\b)/i,/^(?:weekday\s+saturday\b)/i,/^(?:weekday\s+sunday\b)/i,/^(?:weekend\s+friday\b)/i,/^(?:weekend\s+saturday\b)/i,/^(?:\d\d\d\d-\d\d-\d\d\b)/i,/^(?:title\s[^\n]+)/i,/^(?:accDescription\s[^#\n;]+)/i,/^(?:section\s[^\n]+)/i,/^(?:[^:\n]+)/i,/^(?::[^#\n;]+)/i,/^(?::)/i,/^(?:$)/i,/^(?:.)/i],conditions:{acc_descr_multiline:{rules:[6,7],inclusive:!1},acc_descr:{rules:[4],inclusive:!1},acc_title:{rules:[2],inclusive:!1},callbackargs:{rules:[21,22],inclusive:!1},callbackname:{rules:[18,19,20],inclusive:!1},href:{rules:[15,16],inclusive:!1},click:{rules:[24,25],inclusive:!1},INITIAL:{rules:[0,1,3,5,8,9,10,11,12,13,14,17,23,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],inclusive:!0}}};return b})();p.lexer=v;function g(){this.yy={}}return c(g,"Parser"),g.prototype=p,p.Parser=g,new g})();Zt.parser=Zt;var di=Zt;Q.default.extend(Ge.default);Q.default.extend(Xe.default);Q.default.extend(Ue.default);var Ne={friday:5,saturday:6},J="",te="",ee=void 0,ie="",pt=[],vt=[],re=new Map,ne=[],Mt=[],yt="",se="",qe=["active","done","crit","milestone","vert"],ae=[],ht="",Tt=!1,oe=!1,ce="sunday",Et="saturday",Qt=0,fi=c(function(){ne=[],Mt=[],yt="",ae=[],St=0,Jt=void 0,Ct=void 0,X=[],J="",te="",se="",ee=void 0,ie="",pt=[],vt=[],Tt=!1,oe=!1,Qt=0,re=new Map,ht="",me(),ce="sunday",Et="saturday"},"clear"),hi=c(function(t){ht=t},"setDiagramId"),mi=c(function(t){te=t},"setAxisFormat"),ki=c(function(){return te},"getAxisFormat"),yi=c(function(t){ee=t},"setTickInterval"),gi=c(function(){return ee},"getTickInterval"),pi=c(function(t){ie=t},"setTodayMarker"),vi=c(function(){return ie},"getTodayMarker"),Ti=c(function(t){J=t},"setDateFormat"),bi=c(function(){Tt=!0},"enableInclusiveEndDates"),xi=c(function(){return Tt},"endDatesAreInclusive"),wi=c(function(){oe=!0},"enableTopAxis"),_i=c(function(){return oe},"topAxisEnabled"),Di=c(function(t){se=t},"setDisplayMode"),Si=c(function(){return se},"getDisplayMode"),Ci=c(function(){return J},"getDateFormat"),Mi=c(function(t){pt=t.toLowerCase().split(/[\s,]+/)},"setIncludes"),Ei=c(function(){return pt},"getIncludes"),Ii=c(function(t){vt=t.toLowerCase().split(/[\s,]+/)},"setExcludes"),Yi=c(function(){return vt},"getExcludes"),Ai=c(function(){return re},"getLinks"),$i=c(function(t){yt=t,ne.push(t)},"addSection"),Li=c(function(){return ne},"getSections"),Fi=c(function(){let t=He(),e=10,a=0;for(;!t&&a<e;)t=He(),a++;return Mt=X,Mt},"getTasks"),Ze=c(function(t,e,a,s){let n=t.format(e.trim()),l=t.format("YYYY-MM-DD");return s.includes(n)||s.includes(l)?!1:a.includes("weekends")&&(t.isoWeekday()===Ne[Et]||t.isoWeekday()===Ne[Et]+1)||a.includes(t.format("dddd").toLowerCase())?!0:a.includes(n)||a.includes(l)},"isInvalidDate"),Oi=c(function(t){ce=t},"setWeekday"),Wi=c(function(){return ce},"getWeekday"),Vi=c(function(t){Et=t},"setWeekend"),Qe=c(function(t,e,a,s){if(!a.length||t.manualEndTime)return;let n;t.startTime instanceof Date?n=(0,Q.default)(t.startTime):n=(0,Q.default)(t.startTime,e,!0),n=n.add(1,"d");let l;t.endTime instanceof Date?l=(0,Q.default)(t.endTime):l=(0,Q.default)(t.endTime,e,!0);let[k,_]=Pi(n,l,e,a,s);t.endTime=k.toDate(),t.renderEndTime=_},"checkTaskDates"),Pi=c(function(t,e,a,s,n){let l=!1,k=null,_=e.add(1e4,"d");for(;t<=e;){if(l||(k=e.toDate()),l=Ze(t,a,s,n),l&&(e=e.add(1,"d"),e>_))throw new Error("Failed to find a valid date that was not excluded by `excludes` after 10,000 iterations.");t=t.add(1,"d")}return[e,k]},"fixTaskDates"),Kt=c(function(t,e,a){if(a=a.trim(),c(_=>{let w=_.trim();return w==="x"||w==="X"},"isTimestampFormat")(e)&&/^\d+$/.test(a))return new Date(Number(a));let l=/^after\s+(?<ids>[\d\w- ]+)/.exec(a);if(l!==null){let _=null;for(let F of l.groups.ids.split(" ")){let E=ct(F);E!==void 0&&(!_||E.endTime>_.endTime)&&(_=E)}if(_)return _.endTime;let w=new Date;return w.setHours(0,0,0,0),w}let k=(0,Q.default)(a,e.trim(),!0);if(k.isValid())return k.toDate();{it.debug("Invalid date:"+a),it.debug("With date format:"+e.trim());let _=new Date(a);if(_===void 0||isNaN(_.getTime())||_.getFullYear()<-1e4||_.getFullYear()>1e4)throw new Error("Invalid date:"+a);return _}},"getStartDate"),Ke=c(function(t){let e=/^(\d+(?:\.\d+)?)([Mdhmswy]|ms)$/.exec(t.trim());return e!==null?[Number.parseFloat(e[1]),e[2]]:[NaN,"ms"]},"parseDuration"),Je=c(function(t,e,a,s=!1){a=a.trim();let l=/^until\s+(?<ids>[\d\w- ]+)/.exec(a);if(l!==null){let E=null;for(let Y of l.groups.ids.split(" ")){let C=ct(Y);C!==void 0&&(!E||C.startTime<E.startTime)&&(E=C)}if(E)return E.startTime;let V=new Date;return V.setHours(0,0,0,0),V}let k=(0,Q.default)(a,e.trim(),!0);if(k.isValid())return s&&(k=k.add(1,"d")),k.toDate();let _=(0,Q.default)(t),[w,F]=Ke(a);if(!Number.isNaN(w)){let E=_.add(w,F);E.isValid()&&(_=E)}return _.toDate()},"getEndDate"),St=0,kt=c(function(t){return t===void 0?(St=St+1,"task"+St):t},"parseId"),zi=c(function(t,e){let a;e.substr(0,1)===":"?a=e.substr(1,e.length):a=e;let s=a.split(","),n={};le(s,n,qe);for(let k=0;k<s.length;k++)s[k]=s[k].trim();let l="";switch(s.length){case 1:n.id=kt(),n.startTime=t.endTime,l=s[0];break;case 2:n.id=kt(),n.startTime=Kt(void 0,J,s[0]),l=s[1];break;case 3:n.id=kt(s[0]),n.startTime=Kt(void 0,J,s[1]),l=s[2];break;default:}return l&&(n.endTime=Je(n.startTime,J,l,Tt),n.manualEndTime=(0,Q.default)(l,"YYYY-MM-DD",!0).isValid(),Qe(n,J,vt,pt)),n},"compileData"),Ri=c(function(t,e){let a;e.substr(0,1)===":"?a=e.substr(1,e.length):a=e;let s=a.split(","),n={};le(s,n,qe);for(let l=0;l<s.length;l++)s[l]=s[l].trim();switch(s.length){case 1:n.id=kt(),n.startTime={type:"prevTaskEnd",id:t},n.endTime={data:s[0]};break;case 2:n.id=kt(),n.startTime={type:"getStartDate",startData:s[0]},n.endTime={data:s[1]};break;case 3:n.id=kt(s[0]),n.startTime={type:"getStartDate",startData:s[1]},n.endTime={data:s[2]};break;default:}return n},"parseData"),Jt,Ct,X=[],ti={},Ni=c(function(t,e){let a={section:yt,type:yt,processed:!1,manualEndTime:!1,renderEndTime:null,raw:{data:e},task:t,classes:[]},s=Ri(Ct,e);a.raw.startTime=s.startTime,a.raw.endTime=s.endTime,a.id=s.id,a.prevTaskId=Ct,a.active=s.active,a.done=s.done,a.crit=s.crit,a.milestone=s.milestone,a.vert=s.vert,a.order=Qt,Qt++;let n=X.push(a);Ct=a.id,ti[a.id]=n-1},"addTask"),ct=c(function(t){let e=ti[t];return X[e]},"findTaskById"),Hi=c(function(t,e){let a={section:yt,type:yt,description:t,task:t,classes:[]},s=zi(Jt,e);a.startTime=s.startTime,a.endTime=s.endTime,a.id=s.id,a.active=s.active,a.done=s.done,a.crit=s.crit,a.milestone=s.milestone,a.vert=s.vert,Jt=a,Mt.push(a)},"addTaskOrg"),He=c(function(){let t=c(function(a){let s=X[a],n="";switch(X[a].raw.startTime.type){case"prevTaskEnd":{let l=ct(s.prevTaskId);s.startTime=l.endTime;break}case"getStartDate":n=Kt(void 0,J,X[a].raw.startTime.startData),n&&(X[a].startTime=n);break}return X[a].startTime&&(X[a].endTime=Je(X[a].startTime,J,X[a].raw.endTime.data,Tt),X[a].endTime&&(X[a].processed=!0,X[a].manualEndTime=(0,Q.default)(X[a].raw.endTime.data,"YYYY-MM-DD",!0).isValid(),Qe(X[a],J,vt,pt))),X[a].processed},"compileTask"),e=!0;for(let[a,s]of X.entries())t(a),e=e&&s.processed;return e},"compileTasks"),Bi=c(function(t,e){let a=e;ot().securityLevel!=="loose"&&(a=(0,je.sanitizeUrl)(e)),t.split(",").forEach(function(s){ct(s)!==void 0&&(ii(s,()=>{window.open(a,"_self")}),re.set(s,a))}),ei(t,"clickable")},"setLink"),ei=c(function(t,e){t.split(",").forEach(function(a){let s=ct(a);s!==void 0&&s.classes.push(e)})},"setClass"),ji=c(function(t,e,a){if(ot().securityLevel!=="loose"||e===void 0)return;let s=[];if(typeof a=="string"){s=a.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);for(let l=0;l<s.length;l++){let k=s[l].trim();k.startsWith('"')&&k.endsWith('"')&&(k=k.substr(1,k.length-2)),s[l]=k}}s.length===0&&s.push(t),ct(t)!==void 0&&ii(t,()=>{$e.runFunc(e,...s)})},"setClickFun"),ii=c(function(t,e){ae.push(function(){let a=ht?`${ht}-${t}`:t,s=document.querySelector(`[id="${a}"]`);s!==null&&s.addEventListener("click",function(){e()})},function(){let a=ht?`${ht}-${t}`:t,s=document.querySelector(`[id="${a}-text"]`);s!==null&&s.addEventListener("click",function(){e()})})},"pushFun"),Gi=c(function(t,e,a){t.split(",").forEach(function(s){ji(s,e,a)}),ei(t,"clickable")},"setClickEvent"),Xi=c(function(t){ae.forEach(function(e){e(t)})},"bindFunctions"),Ui={getConfig:c(()=>ot().gantt,"getConfig"),clear:fi,setDateFormat:Ti,getDateFormat:Ci,enableInclusiveEndDates:bi,endDatesAreInclusive:xi,enableTopAxis:wi,topAxisEnabled:_i,setAxisFormat:mi,getAxisFormat:ki,setTickInterval:yi,getTickInterval:gi,setTodayMarker:pi,getTodayMarker:vi,setAccTitle:ke,getAccTitle:ye,setDiagramTitle:ve,getDiagramTitle:Te,setDiagramId:hi,setDisplayMode:Di,getDisplayMode:Si,setAccDescription:ge,getAccDescription:pe,addSection:$i,getSections:Li,getTasks:Fi,addTask:Ni,findTaskById:ct,addTaskOrg:Hi,setIncludes:Mi,getIncludes:Ei,setExcludes:Ii,getExcludes:Yi,setClickEvent:Gi,setLink:Bi,getLinks:Ai,bindFunctions:Xi,parseDuration:Ke,isInvalidDate:Ze,setWeekday:Oi,getWeekday:Wi,setWeekend:Vi};function le(t,e,a){let s=!0;for(;s;)s=!1,a.forEach(function(n){let l="^\\s*"+n+"\\s*$",k=new RegExp(l);t[0].match(k)&&(e[n]=!0,t.shift(1),s=!0)})}c(le,"getTaskTags");mt.default.extend(ri.default);var qi=c(function(){it.debug("Something is calling, setConf, remove the call")},"setConf"),Be={monday:De,tuesday:Se,wednesday:Ce,thursday:Me,friday:Ee,saturday:Ie,sunday:_e},Zi=c((t,e)=>{let a=[...t].map(()=>-1/0),s=[...t].sort((l,k)=>l.startTime-k.startTime||l.order-k.order),n=0;for(let l of s)for(let k=0;k<a.length;k++)if(l.startTime>=a[k]){a[k]=l.endTime,l.order=k+e,k>n&&(n=k);break}return n},"getMaxIntersections"),et,qt=1e4,Qi=c(function(t,e,a,s){let n=ot().gantt;s.db.setDiagramId(e);let l=ot().securityLevel,k;l==="sandbox"&&(k=gt("#i"+e));let _=l==="sandbox"?gt(k.nodes()[0].contentDocument.body):gt("body"),w=l==="sandbox"?k.nodes()[0].contentDocument:document,F=w.getElementById(e);et=F.parentElement.offsetWidth,et===void 0&&(et=1200),n.useWidth!==void 0&&(et=n.useWidth);let E=s.db.getTasks(),V=[];for(let f of E)V.push(f.type);V=$(V);let Y={},C=2*n.topPadding;if(s.db.getDisplayMode()==="compact"||n.displayMode==="compact"){let f={};for(let v of E)f[v.section]===void 0?f[v.section]=[v]:f[v.section].push(v);let p=0;for(let v of Object.keys(f)){let g=Zi(f[v],p)+1;p+=g,C+=g*(n.barHeight+n.barGap),Y[v]=g}}else{C+=E.length*(n.barHeight+n.barGap);for(let f of V)Y[f]=E.filter(p=>p.type===f).length}F.setAttribute("viewBox","0 0 "+et+" "+C);let x=_.select(`[id="${e}"]`),y=Ae().domain([xe(E,function(f){return f.startTime}),be(E,function(f){return f.endTime})]).rangeRound([0,et-n.leftPadding-n.rightPadding]);function W(f,p){let v=f.startTime,g=p.startTime,b=0;return v>g?b=1:v<g&&(b=-1),b}c(W,"taskCompare"),E.sort(W),A(E,et,C),he(x,C,et,n.useMaxWidth),x.append("text").text(s.db.getDiagramTitle()).attr("x",et/2).attr("y",n.titleTopMargin).attr("class","titleText");function A(f,p,v){let g=n.barHeight,b=g+n.barGap,o=n.topPadding,d=n.leftPadding,h=Ye().domain([0,V.length]).range(["#00B9FA","#F95002"]).interpolate(we);H(b,o,d,p,v,f,s.db.getExcludes(),s.db.getIncludes()),T(d,o,p,v),N(f,b,o,d,g,h,p,v),u(b,o,d,g,h),M(d,o,p,v)}c(A,"makeGantt");function N(f,p,v,g,b,o,d){f.sort((i,S)=>i.vert===S.vert?0:i.vert?1:-1);let m=[...new Set(f.map(i=>i.order))].map(i=>f.find(S=>S.order===i));x.append("g").selectAll("rect").data(m).enter().append("rect").attr("x",0).attr("y",function(i,S){return S=i.order,S*p+v-2}).attr("width",function(){return d-n.rightPadding/2}).attr("height",p).attr("class",function(i){for(let[S,P]of V.entries())if(i.type===P)return"section section"+S%n.numberSectionStyles;return"section section0"}).enter();let D=x.append("g").selectAll("rect").data(f).enter(),r=s.db.getLinks();if(D.append("rect").attr("id",function(i){return e+"-"+i.id}).attr("rx",3).attr("ry",3).attr("x",function(i){return i.milestone?y(i.startTime)+g+.5*(y(i.endTime)-y(i.startTime))-.5*b:y(i.startTime)+g}).attr("y",function(i,S){return S=i.order,i.vert?n.gridLineStartPadding:S*p+v}).attr("width",function(i){return i.milestone?b:i.vert?.08*b:y(i.renderEndTime||i.endTime)-y(i.startTime)}).attr("height",function(i){return i.vert?E.length*(n.barHeight+n.barGap)+n.barHeight*2:b}).attr("transform-origin",function(i,S){return S=i.order,(y(i.startTime)+g+.5*(y(i.endTime)-y(i.startTime))).toString()+"px "+(S*p+v+.5*b).toString()+"px"}).attr("class",function(i){let S="task",P="";i.classes.length>0&&(P=i.classes.join(" "));let L=0;for(let[j,R]of V.entries())i.type===R&&(L=j%n.numberSectionStyles);let O="";return i.active?i.crit?O+=" activeCrit":O=" active":i.done?i.crit?O=" doneCrit":O=" done":i.crit&&(O+=" crit"),O.length===0&&(O=" task"),i.milestone&&(O=" milestone "+O),i.vert&&(O=" vert "+O),O+=L,O+=" "+P,S+O}),D.append("text").attr("id",function(i){return e+"-"+i.id+"-text"}).text(function(i){return i.task}).attr("font-size",n.fontSize).attr("x",function(i){let S=y(i.startTime),P=y(i.renderEndTime||i.endTime);if(i.milestone&&(S+=.5*(y(i.endTime)-y(i.startTime))-.5*b,P=S+b),i.vert)return y(i.startTime)+g;let L=this.getBBox().width;return L>P-S?P+L+1.5*n.leftPadding>d?S+g-5:P+g+5:(P-S)/2+S+g}).attr("y",function(i,S){return i.vert?n.gridLineStartPadding+E.length*(n.barHeight+n.barGap)+60:(S=i.order,S*p+n.barHeight/2+(n.fontSize/2-2)+v)}).attr("text-height",b).attr("class",function(i){let S=y(i.startTime),P=y(i.endTime);i.milestone&&(P=S+b);let L=this.getBBox().width,O="";i.classes.length>0&&(O=i.classes.join(" "));let j=0;for(let[B,U]of V.entries())i.type===U&&(j=B%n.numberSectionStyles);let R="";return i.active&&(i.crit?R="activeCritText"+j:R="activeText"+j),i.done?i.crit?R=R+" doneCritText"+j:R=R+" doneText"+j:i.crit&&(R=R+" critText"+j),i.milestone&&(R+=" milestoneText"),i.vert&&(R+=" vertText"),L>P-S?P+L+1.5*n.leftPadding>d?O+" taskTextOutsideLeft taskTextOutside"+j+" "+R:O+" taskTextOutsideRight taskTextOutside"+j+" "+R+" width-"+L:O+" taskText taskText"+j+" "+R+" width-"+L}),ot().securityLevel==="sandbox"){let i;i=gt("#i"+e);let S=i.nodes()[0].contentDocument;D.filter(function(P){return r.has(P.id)}).each(function(P){var L=S.querySelector("#"+CSS.escape(e+"-"+P.id)),O=S.querySelector("#"+CSS.escape(e+"-"+P.id+"-text"));let j=L.parentNode;var R=S.createElement("a");R.setAttribute("xlink:href",r.get(P.id)),R.setAttribute("target","_top"),j.appendChild(R),R.appendChild(L),R.appendChild(O)})}}c(N,"drawRects");function H(f,p,v,g,b,o,d,h){if(d.length===0&&h.length===0)return;let m,D;for(let{startTime:L,endTime:O}of o)(m===void 0||L<m)&&(m=L),(D===void 0||O>D)&&(D=O);if(!m||!D)return;if((0,mt.default)(D).diff((0,mt.default)(m),"year")>5){it.warn("The difference between the min and max time is more than 5 years. This will cause performance issues. Skipping drawing exclude days.");return}let r=s.db.getDateFormat(),z=[],i=null,S=(0,mt.default)(m);for(;S.valueOf()<=D;)s.db.isInvalidDate(S,r,d,h)?i?i.end=S:i={start:S,end:S}:i&&(z.push(i),i=null),S=S.add(1,"d");x.append("g").selectAll("rect").data(z).enter().append("rect").attr("id",L=>e+"-exclude-"+L.start.format("YYYY-MM-DD")).attr("x",L=>y(L.start.startOf("day"))+v).attr("y",n.gridLineStartPadding).attr("width",L=>y(L.end.endOf("day"))-y(L.start.startOf("day"))).attr("height",b-p-n.gridLineStartPadding).attr("transform-origin",function(L,O){return(y(L.start)+v+.5*(y(L.end)-y(L.start))).toString()+"px "+(O*f+.5*b).toString()+"px"}).attr("class","exclude-range")}c(H,"drawExcludeDays");function I(f,p,v,g){if(v<=0||f>p)return 1/0;let b=p-f,o=mt.default.duration({[g??"day"]:v}).asMilliseconds();return o<=0?1/0:Math.ceil(b/o)}c(I,"getEstimatedTickCount");function T(f,p,v,g){let b=s.db.getDateFormat(),o=s.db.getAxisFormat(),d;o?d=o:b==="D"?d="%d":d=n.axisFormat??"%Y-%m-%d";let h=We(y).tickSize(-g+p+n.gridLineStartPadding).tickFormat(Vt(d)),D=/^([1-9]\d*)(millisecond|second|minute|hour|day|week|month)$/.exec(s.db.getTickInterval()||n.tickInterval);if(D!==null){let r=parseInt(D[1],10);if(isNaN(r)||r<=0)it.warn(`Invalid tick interval value: "${D[1]}". Skipping custom tick interval.`);else{let z=D[2],i=s.db.getWeekday()||n.weekday,S=y.domain(),P=S[0],L=S[1],O=I(P,L,r,z);if(O>qt)it.warn(`The tick interval "${r}${z}" would generate ${O} ticks, which exceeds the maximum allowed (${qt}). This may indicate an invalid date or time range. Skipping custom tick interval.`);else switch(z){case"millisecond":h.ticks(At.every(r));break;case"second":h.ticks($t.every(r));break;case"minute":h.ticks(Lt.every(r));break;case"hour":h.ticks(Ft.every(r));break;case"day":h.ticks(Ot.every(r));break;case"week":h.ticks(Be[i].every(r));break;case"month":h.ticks(Wt.every(r));break}}}if(x.append("g").attr("class","grid").attr("transform","translate("+f+", "+(g-50)+")").call(h).selectAll("text").style("text-anchor","middle").attr("fill","#000").attr("stroke","none").attr("font-size",10).attr("dy","1em"),s.db.topAxisEnabled()||n.topAxis){let r=Oe(y).tickSize(-g+p+n.gridLineStartPadding).tickFormat(Vt(d));if(D!==null){let z=parseInt(D[1],10);if(isNaN(z)||z<=0)it.warn(`Invalid tick interval value: "${D[1]}". Skipping custom tick interval.`);else{let i=D[2],S=s.db.getWeekday()||n.weekday,P=y.domain(),L=P[0],O=P[1];if(I(L,O,z,i)<=qt)switch(i){case"millisecond":r.ticks(At.every(z));break;case"second":r.ticks($t.every(z));break;case"minute":r.ticks(Lt.every(z));break;case"hour":r.ticks(Ft.every(z));break;case"day":r.ticks(Ot.every(z));break;case"week":r.ticks(Be[S].every(z));break;case"month":r.ticks(Wt.every(z));break}}}x.append("g").attr("class","grid").attr("transform","translate("+f+", "+p+")").call(r).selectAll("text").style("text-anchor","middle").attr("fill","#000").attr("stroke","none").attr("font-size",10)}}c(T,"makeGrid");function u(f,p){let v=0,g=Object.keys(Y).map(b=>[b,Y[b]]);x.append("g").selectAll("text").data(g).enter().append(function(b){let o=b[0].split(fe.lineBreakRegex),d=-(o.length-1)/2,h=w.createElementNS("http://www.w3.org/2000/svg","text");h.setAttribute("dy",d+"em");for(let[m,D]of o.entries()){let r=w.createElementNS("http://www.w3.org/2000/svg","tspan");r.setAttribute("alignment-baseline","central"),r.setAttribute("x","10"),m>0&&r.setAttribute("dy","1em"),r.textContent=D,h.appendChild(r)}return h}).attr("x",10).attr("y",function(b,o){if(o>0)for(let d=0;d<o;d++)return v+=g[o-1][1],b[1]*f/2+v*f+p;else return b[1]*f/2+p}).attr("font-size",n.sectionFontSize).attr("class",function(b){for(let[o,d]of V.entries())if(b[0]===d)return"sectionTitle sectionTitle"+o%n.numberSectionStyles;return"sectionTitle"})}c(u,"vertLabels");function M(f,p,v,g){let b=s.db.getTodayMarker();if(b==="off")return;let o=x.append("g").attr("class","today"),d=new Date,h=o.append("line");h.attr("x1",y(d)+f).attr("x2",y(d)+f).attr("y1",n.titleTopMargin).attr("y2",g-n.titleTopMargin).attr("class","today"),b!==""&&h.attr("style",b.replace(/,/g,";"))}c(M,"drawToday");function $(f){let p={},v=[];for(let g=0,b=f.length;g<b;++g)Object.prototype.hasOwnProperty.call(p,f[g])||(p[f[g]]=!0,v.push(f[g]));return v}c($,"checkUnique")},"draw"),Ki={setConf:qi,draw:Qi},Ji=c(t=>`
  .mermaid-main-font {
        font-family: ${t.fontFamily};
  }

  .exclude-range {
    fill: ${t.excludeBkgColor};
  }

  .section {
    stroke: none;
    opacity: 0.2;
  }

  .section0 {
    fill: ${t.sectionBkgColor};
  }

  .section2 {
    fill: ${t.sectionBkgColor2};
  }

  .section1,
  .section3 {
    fill: ${t.altSectionBkgColor};
    opacity: 0.2;
  }

  .sectionTitle0 {
    fill: ${t.titleColor};
  }

  .sectionTitle1 {
    fill: ${t.titleColor};
  }

  .sectionTitle2 {
    fill: ${t.titleColor};
  }

  .sectionTitle3 {
    fill: ${t.titleColor};
  }

  .sectionTitle {
    text-anchor: start;
    font-family: ${t.fontFamily};
  }


  /* Grid and axis */

  .grid .tick {
    stroke: ${t.gridColor};
    opacity: 0.8;
    shape-rendering: crispEdges;
  }

  .grid .tick text {
    font-family: ${t.fontFamily};
    fill: ${t.textColor};
  }

  .grid path {
    stroke-width: 0;
  }


  /* Today line */

  .today {
    fill: none;
    stroke: ${t.todayLineColor};
    stroke-width: 2px;
  }


  /* Task styling */

  /* Default task */

  .task {
    stroke-width: 2;
  }

  .taskText {
    text-anchor: middle;
    font-family: ${t.fontFamily};
  }

  .taskTextOutsideRight {
    fill: ${t.taskTextDarkColor};
    text-anchor: start;
    font-family: ${t.fontFamily};
  }

  .taskTextOutsideLeft {
    fill: ${t.taskTextDarkColor};
    text-anchor: end;
  }


  /* Special case clickable */

  .task.clickable {
    cursor: pointer;
  }

  .taskText.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }

  .taskTextOutsideLeft.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }

  .taskTextOutsideRight.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }


  /* Specific task settings for the sections*/

  .taskText0,
  .taskText1,
  .taskText2,
  .taskText3 {
    fill: ${t.taskTextColor};
  }

  .task0,
  .task1,
  .task2,
  .task3 {
    fill: ${t.taskBkgColor};
    stroke: ${t.taskBorderColor};
  }

  .taskTextOutside0,
  .taskTextOutside2
  {
    fill: ${t.taskTextOutsideColor};
  }

  .taskTextOutside1,
  .taskTextOutside3 {
    fill: ${t.taskTextOutsideColor};
  }


  /* Active task */

  .active0,
  .active1,
  .active2,
  .active3 {
    fill: ${t.activeTaskBkgColor};
    stroke: ${t.activeTaskBorderColor};
  }

  .activeText0,
  .activeText1,
  .activeText2,
  .activeText3 {
    fill: ${t.taskTextDarkColor} !important;
  }


  /* Completed task */

  .done0,
  .done1,
  .done2,
  .done3 {
    stroke: ${t.doneTaskBorderColor};
    fill: ${t.doneTaskBkgColor};
    stroke-width: 2;
  }

  .doneText0,
  .doneText1,
  .doneText2,
  .doneText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  /* Done task text displayed outside the bar sits against the diagram background,
     not against the done-task bar, so it must use the outside/contrast color. */
  .doneText0.taskTextOutsideLeft,
  .doneText0.taskTextOutsideRight,
  .doneText1.taskTextOutsideLeft,
  .doneText1.taskTextOutsideRight,
  .doneText2.taskTextOutsideLeft,
  .doneText2.taskTextOutsideRight,
  .doneText3.taskTextOutsideLeft,
  .doneText3.taskTextOutsideRight {
    fill: ${t.taskTextOutsideColor} !important;
  }


  /* Tasks on the critical line */

  .crit0,
  .crit1,
  .crit2,
  .crit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.critBkgColor};
    stroke-width: 2;
  }

  .activeCrit0,
  .activeCrit1,
  .activeCrit2,
  .activeCrit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.activeTaskBkgColor};
    stroke-width: 2;
  }

  .doneCrit0,
  .doneCrit1,
  .doneCrit2,
  .doneCrit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.doneTaskBkgColor};
    stroke-width: 2;
    cursor: pointer;
    shape-rendering: crispEdges;
  }

  .milestone {
    transform: rotate(45deg) scale(0.8,0.8);
  }

  .milestoneText {
    font-style: italic;
  }
  .doneCritText0,
  .doneCritText1,
  .doneCritText2,
  .doneCritText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  /* Done-crit task text outside the bar — same reasoning as doneText above. */
  .doneCritText0.taskTextOutsideLeft,
  .doneCritText0.taskTextOutsideRight,
  .doneCritText1.taskTextOutsideLeft,
  .doneCritText1.taskTextOutsideRight,
  .doneCritText2.taskTextOutsideLeft,
  .doneCritText2.taskTextOutsideRight,
  .doneCritText3.taskTextOutsideLeft,
  .doneCritText3.taskTextOutsideRight {
    fill: ${t.taskTextOutsideColor} !important;
  }

  .vert {
    stroke: ${t.vertLineColor};
  }

  .vertText {
    font-size: 15px;
    text-anchor: middle;
    fill: ${t.vertLineColor} !important;
  }

  .activeCritText0,
  .activeCritText1,
  .activeCritText2,
  .activeCritText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  .titleText {
    text-anchor: middle;
    font-size: 18px;
    fill: ${t.titleColor||t.textColor};
    font-family: ${t.fontFamily};
  }
`,"getStyles"),tr=Ji,or={parser:di,db:Ui,renderer:Ki,styles:tr};export{or as diagram};
