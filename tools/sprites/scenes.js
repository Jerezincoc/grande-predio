const W_=64,H_=40;
const mk=()=>new Buf(W_,H_);
const WK=(skin,hat)=>({skin,style:"short",hair:"#2b2024",top:["#e8742c","#c85a1c","#8a3a14"],pant:["#6a7a8a","#55657a","#3e4a5c"],hat:hat,garment:"vest",belt:"#3a2a22",sleeve:["#e8742c","#c85a1c","#8a3a14"],brow:true});
const WORKER=[WK(1,["#ffe08a","#f2c230","#b8901c"]),WK(2,["#f6f0e0","#d8d0bc","#a8a090"]),WK(0,["#ffe08a","#f2c230","#b8901c"])];
const CIV={
 baker:{skin:3,style:"white",hair:"#e8e4e0",top:["#fff","#f2eee0","#cfc8b8"],pant:["#6a5a4a","#54463a","#3a2e26"],garment:"apron",mustache:true,hair2:"#c8c4c0"},
 cust:{skin:1,style:"curly",hair:"#3a2a22",top:["#e8a0a0","#c8606a","#8a3a4a"],pant:["#4a5a7a","#3a4866","#2a3450"],glasses:true,sleeve:["#e8a0a0","#c8606a","#8a3a4a"]},
 sleeper:{skin:2,style:"short",hair:"#1c1218",top:["#8a9aa8","#6a7a8c","#4a5668"],pant:["#4a4a5a","#3a3a4a","#2a2a38"]}
};
function place(b,st,pose,x,foot,flip){const p=person(st,pose);b.blit(p,x-11,foot-25,flip)}
// ---------- PADARIA (dia) ----------
function padaria(f){const b=mk();
 b.rect(0,0,64,40,"#efe0bd");
 for(let y=22;y<32;y++)for(let x=0;x<64;x++)b.set(x,y,(x%4==0||y%4==2)?"#c8c0a8":"#f2eee0");
 b.rect(0,21,64,1,"#4f7fa0");b.rect(0,20,64,1,"#3a6080");
 for(let y=32;y<40;y++)for(let x=0;x<64;x++)b.set(x,y,((x>>2)+(y>>2))%2?"#c9b08a":"#b49a76");
 b.rect(0,32,64,1,"#8a7658");
 // relógio e prateleira
 b.disc(32,7,4,"#f2eee0");b.disc(32,7,3,"#fffaf0");b.set(32,7,"#2b2024");const a=f%4*Math.PI/2;b.line(32,7,32+Math.round(Math.sin(a)*3),7-Math.round(Math.cos(a)*3),"#2b2024");b.line(32,7,32+2,7,"#2b2024");
 b.rect(42,8,20,1,"#7a5436");b.rect(42,9,20,1,"#a8803c");
 for(let i=0;i<4;i++){b.rect(43+i*5,5,4,3,["#c8663a","#a8c06a","#e8c48c","#c8663a"][i]);b.rect(43+i*5,5,4,1,"#f2eee0")}
 // cartaz
 b.rect(52,12,10,6,"#f2eee0");b.rect(52,12,10,1,"#c8663a");for(let i=0;i<4;i++)b.rect(54+i*2,14,1,2,"#2b2024");b.rect(53,17,8,1,"#c8663a");
 // forno
 b.rect(14,2,4,10,"#6a4a44");b.rect(13,2,6,1,"#4a3430");
 for(let i=0;i<3;i++)b.set(15+(f+i)%2,-1+i*0+1,"#8a8a96");
 for(let y=10;y<32;y++)for(let x=2;x<20;x++){const row=(y-10)>>1,off=row%2?3:0;b.set(x,y,((y-10)%2==1)||((x+off)%6==0)?"#7a3a2c":(row%3==1?"#b8604a":"#a8523c"))}
 b.rect(2,10,18,2,"#6a3228");b.rect(2,10,18,1,"#8a4a3a");
 b.rect(5,21,12,11,"#1c1010");for(let i=0;i<5;i++)b.set(5+i+1,21+(i%2),"#1c1010");b.rect(6,20,10,1,"#7a3a2c");b.rect(5,20,1,1,"#a8523c");
 const fire=[["#f08a2c","#ffd36b"],["#d8402c","#f08a2c"],["#f08a2c","#ffd36b"],["#ffd36b","#fff0b0"]][f%4];
 for(let i=0;i<10;i++){const h=2+((i*7+f*3)%4);b.rect(6+i,31-h,1,h,i%3==0?fire[1]:fire[0])}
 b.rect(6,31,10,1,"#d8402c");
 b.rect(8,27,3,2,"#d9a45c");b.rect(8,27,3,1,"#e8c48c");b.rect(13,26,3,2,"#c8903c");
 // bandeja queimada (ninguém vê)
 b.rect(4,8,10,1,"#4a4a56");for(const x of[5,8,11])b.rect(x,6,2,2,"#1c1214");steam(b,5,4,f,"#6a6a76");steam(b,11,4,f+2,"#6a6a76");
 // saco de farinha
 b.rect(21,26,6,7,"#e8dcc0");b.rect(21,26,6,1,"#c8bc9c");b.rect(22,28,4,2,"#c8663a");b.rect(23,28,2,2,"#f2eee0");b.rect(21,26,1,7,"#c8bc9c");
 // gato dormindo na vitrine
 cat(b,27,10,f,"sleep");b.set(28,9,"#b8c8d0");
 // padeiro atrás do balcão
 place(b,CIV.baker,P.knead(f%4),47,32);
 b.rect(43,26,10,1,"#a8803c");b.rect(44,25,8,1,"#d9b46c");
 for(let i=0;i<3;i++)b.set(45+((f+i*2)%7),24-((f+i)%3),"#f6f0e0");
 // balcão
 b.rect(23,25,38,8,"#8a5a3c");b.rect(23,24,38,1,"#b07a52");b.rect(23,25,38,1,"#6a4228");
 for(let i=0;i<4;i++){b.rect(25+i*9,27,7,5,"#a06c46");b.rect(25+i*9,27,7,1,"#b88458");b.rect(25+i*9,31,7,1,"#6a4228")}
 // vitrine
 b.rect(24,15,20,9,"#cfe6e8");b.rect(24,15,20,1,"#9ac0c8");b.rect(24,15,1,9,"#9ac0c8");b.rect(43,15,1,9,"#9ac0c8");b.rect(25,19,18,1,"#a8c8d0");b.rect(25,23,18,1,"#8aa8b0");
 for(let i=0;i<4;i++){b.rect(26+i*4,17,3,2,"#d9a45c");b.set(27+i*4,17,"#a8702c");b.rect(26+i*4,17,3,1,"#e8c48c")}
 b.rect(26,21,3,2,"#e8c48c");b.set(27,21,"#f6f0e0");b.set(26,22,"#f6f0e0");b.rect(30,21,3,2,"#8a5a30");b.set(31,21,"#6a3a1c");
 for(let i=0;i<3;i++){const x=34+i*3;b.set(x,21,"#d98a3c");b.rect(x-1,22,3,1,"#d98a3c");b.set(x,23,"#b8661c")}
 b.set(26,24,"#c8663a");b.set(33,24,"#2b2024");
 // caixa registradora
 b.rect(53,19,8,5,"#7a7a86");b.rect(53,19,8,1,"#9a9aa6");b.rect(54,20,4,2,"#8fe0a0");b.rect(54,22,6,1,"#4a4a56");for(let i=0;i<3;i++)b.set(55+i*2,23,"#2b2024");
 // cliente contando moedas
 place(b,CIV.cust,P.coins(f%4),36,38,true);
 b.set(33+[0,-1,-2,-1][f%4],27+[2,0,-3,0][f%4],"#ffd36b");
 b.rect(31,32,3,4,"#d9b46c");b.rect(31,31,3,1,"#c8a05c"); // sacola no chão
 light(b,[{x:10,y:27,r1:6,r2:18,col:"#ffb060"}],"#6a5a50",0.04);
 return b}
// ---------- APARTAMENTO (noite) ----------
function apto(f){const b=mk();
 for(let y=0;y<30;y++)for(let x=0;x<64;x++)b.set(x,y,x%6<3?"#5a4a58":"#54445a");
 b.rect(0,28,64,2,"#3a2e36");b.rect(0,28,64,1,"#8a7a80");
 for(let y=30;y<40;y++)for(let x=0;x<64;x++)b.set(x,y,(x+((y>>2)%2?6:0))%12==0||(y-30)%4==3?"#4a3226":"#6a4a38");
 // tapete
 for(let y=33;y<39;y++)for(let x=12;x<52;x++)b.set(x,y,(x+y)%6<1?"#a8603c":"#8a3f33");b.rect(12,33,40,1,"#c8a05c");b.rect(12,38,40,1,"#c8a05c");
 // janela
 b.rect(43,5,17,19,"#1c1c2c");b.rect(44,6,15,17,"#1f2036");
 for(let i=0;i<7;i++)b.set(45+(i*5+3)%13,7+(i*3)%5,"#cfd8e8");
 b.rect(52,8,3,3,"#f3e2c4");b.set(53,8,"#1f2036");b.set(54,9,"#1f2036");b.set(53,9,"#1f2036");
 b.rect(44,17,5,6,"#2f2a44");b.rect(50,14,4,9,"#2a2540");b.rect(55,18,4,5,"#332c48");
 for(const[x,y]of[[45,18],[47,20],[51,16],[52,19],[51,21],[56,19],[57,21],[45,21]])b.set(x,y,(x+y+f)%5?"#ffd36b":"#8a7a4a");
 b.rect(43,24,17,2,"#8a7a80");b.rect(43,5,17,1,"#8a7a80");b.rect(51,5,1,19,"#8a7a80");
 const sw=f%4<2?0:1;b.rect(41,3,4+sw,22,"#8a3f33");b.rect(41,3,1,22,"#6a2a24");for(let y=4;y<24;y+=3)b.set(42,y,"#a85a4a");b.rect(58-sw,3,4+sw,22,"#8a3f33");b.rect(61,3,1,22,"#6a2a24");
 b.rect(40,2,23,1,"#4a3430");
 // vaso murcho no parapeito + post-it
 b.rect(54,21,4,3,"#c8663a");b.rect(54,21,4,1,"#e08a5a");b.line(56,21,53,16,"#6a6a3a");b.line(56,21,58,17,"#6a6a3a");b.set(53,16,"#8a7a3a");b.set(58,17,"#8a7a3a");b.set(55,19,"#4a6a3a");
 b.rect(58,19,3,3,"#ffd36b");b.set(59,20,"#8a6a1c");b.set(60,21,"#8a6a1c");
 // quadro do veleiro
 b.rect(16,7,10,8,"#3a2a22");b.rect(17,8,8,6,"#9ac0c8");b.rect(17,12,8,2,"#4f7fa0");b.rect(21,9,1,3,"#f2eee0");b.rect(20,11,3,1,"#c8663a");b.rect(21,8,1,1,"#2b2024");
 b.rect(30,8,7,8,"#f2eee0");b.rect(30,8,7,2,"#c8663a");for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.set(31+i*2,11+j*2,"#8a8a96");b.set(33,13,"#c8663a");
 // aquário na prateleira
 b.rect(1,16,14,1,"#7a5436");b.rect(1,17,14,1,"#4a3430");
 b.rect(2,8,12,8,"#2a4a5a");b.rect(2,8,12,1,"#8acad8");b.rect(2,8,1,8,"#8acad8");b.rect(13,8,1,8,"#8acad8");b.rect(3,9,10,7,"#3a7a8a");b.rect(3,14,10,2,"#c8a85c");
 const fx=3+Math.round(4+4*Math.sin(f/2));b.rect(fx,11,3,2,"#ff9a3c");b.set(fx+(Math.cos(f/2)>0?3:-1),11,"#ff9a3c");b.set(fx+1,11,"#1c1218");
 const fy=3+Math.round(6+3*Math.sin(f/2+2));b.rect(fy,12+(f%2),2,1,"#e8e4a0");
 for(let i=0;i<2;i++)b.set(10+i,14-((f+i*2)%5),"#cfe8f0");b.set(5,13,"#5a8a4a");b.set(5,12,"#5a8a4a");b.set(6,14,"#5a8a4a");
 // sofá
 b.rect(14,22,30,10,"#7a3a44");b.rect(14,22,30,2,"#9a4a54");b.rect(12,25,4,9,"#6a2a34");b.rect(42,25,4,9,"#6a2a34");b.rect(12,25,4,1,"#9a4a54");b.rect(42,25,4,1,"#9a4a54");b.rect(16,30,26,4,"#8a3f4a");b.rect(16,30,26,1,"#a85a64");b.rect(29,30,1,4,"#6a2a34");
 // dorminhoco deitado
 const br=f%4<2?0:1;const lb=new Buf(24,10);
 lb.rect(0,2,5,4,"#e8e4e0");lb.rect(0,2,5,1,"#fff");
 lb.rect(1,1,5,5,SK[2][1]);lb.rect(1,5,5,1,SK[2][2]);lb.rect(0,0,6,2,"#1c1218");lb.set(2,3,SK[2][2]);lb.set(3,3,SK[2][2]);lb.rect(3,5,2,1,"#4a1a1a");
 lb.rect(6,2+br,11,4-br,"#6a7a8c");lb.rect(6,2+br,11,1,"#8a9aa8");lb.rect(6,5,11,1,"#4a5668");
 lb.rect(17,3,4,3,"#3a3a4a");lb.rect(21,4,2,2,"#3a3a4a");lb.rect(21,5,3,1,"#c8c4c0");lb.set(22,5,"#8a8a96");
 lb.rect(8,0+br,8,2,"#e8c48c");lb.rect(8,0+br,8,1,"#f6d8a0");lb.set(10,0+br,"#c8663a");lb.set(12,0+br,"#c8663a");lb.set(14,0+br,"#6a8a4a");
 lb.outline();b.blit(lb,17,21);
 for(let i=0;i<3;i++){const k=(f+i*2)%6;b.set(24+i,19-k,"#cfd8e8");b.set(25+i,18-k,"#cfd8e8")}
 // mesinha + pizza + gato comendo
 b.rect(24,35,22,2,"#5a3a2c");b.rect(24,35,22,1,"#8a5a3c");b.rect(26,37,2,3,"#4a2e22");b.rect(42,37,2,3,"#4a2e22");
 b.rect(27,33,12,3,"#e8c48c");b.rect(27,33,12,1,"#f6d8a0");b.rect(28,34,10,1,"#c8663a");b.set(31,34,"#6a8a4a");b.set(35,34,"#f2eee0");
 b.rect(40,32,3,3,"#c8402c");b.rect(40,32,3,1,"#e8e4e0");b.set(41,33,"#f2eee0");
 cat(b,34,26,f,"eat","#8a8a96","#5a5a66");
 // varal de meia pingando
 b.rect(0,4,13,1,"#8a8a96");b.rect(1,5,2,4,"#c8663a");b.rect(5,5,2,5,"#4f7fa0");b.rect(9,5,2,3,"#f2eee0");if(f%4==3)b.set(6,13,"#9ac0e0");
 // abajur de pé
 b.rect(57,23,1,13,"#3a2e36");b.rect(54,36,7,1,"#3a2e36");b.rect(53,19,9,5,"#e8b86a");b.rect(53,19,9,1,"#ffd98a");b.rect(54,23,7,1,"#b88a3c");
 // luz: abajur (quente) + TV fora de quadro (frio piscando)
 const tv=["#6aa8e8","#e8806a","#8ae8c0","#a8a0f0"][f%4];
 light(b,[{x:57,y:20,r1:12,r2:30,col:"#ffb060"},{x:32,y:40,r1:16,r2:44,col:tv}],"#2a2440",0.34);
 return b}
// ---------- OBRA (dia) ----------
function obra(f){const b=mk();
 for(let y=0;y<32;y++)for(let x=0;x<64;x++){const lim=22+Math.round(Math.sin(y/3)*2);if(x<lim){const row=y>>1,off=row%2?3:0;b.set(x,y,(y%2==1||(x+off)%6==0)?"#cfc4b0":"#a85a44")}else{b.set(x,y,(x+y)%9==0?"#e4dccc":"#d8d0c0")}}
 for(let y=32;y<40;y++)for(let x=0;x<64;x++)b.set(x,y,(x*7+y*3)%11==0?"#a8a29c":"#8a8480");
 b.rect(0,32,64,1,"#6a6460");
 for(const x of[10,12,40,42,47,49])b.rect(x,35+((x/2)%2),1,2,"#5a5450");
 // lâmpada pendurada
 b.rect(32,0,1,7,"#2b2024");b.rect(31,7,3,3,"#ffe9a8");b.rect(31,7,3,1,"#fff6d0");b.set(32,10,"#d8a83c");
 // porta instalada alta demais
 b.rect(43,3,17,26,"#6a4228");b.rect(44,4,15,24,"#3f7a6a");b.rect(44,4,15,1,"#5a9a8a");
 b.rect(46,6,5,8,"#2f6256");b.rect(52,6,5,8,"#2f6256");b.rect(46,16,5,9,"#2f6256");b.rect(52,16,5,9,"#2f6256");
 b.set(57,16,"#d8b83c");b.set(57,17,"#d8b83c");for(const y of[7,24])b.set(44,y,"#8a7a3a");
 b.rect(43,28,17,1,"#4a2e1c");
 // sombra sob a porta (vão até o chão)
 for(let x=43;x<60;x++)b.set(x,29,(x%2)?"#c8bfae":"#d8d0c0");
 // pilha de baldes como degrau
 b.rect(46,28,8,5,"#8a8a96");b.rect(46,28,8,1,"#b0b0bc");b.rect(46,32,8,1,"#5a5a66");b.rect(48,25,6,4,"#c8663a");
 // saco de cimento
 b.rect(2,26,10,6,"#c8bca0");b.rect(2,26,10,1,"#a89c80");b.rect(4,28,6,2,"#4f7fa0");b.set(5,28,"#f2eee0");b.rect(3,31,10,2,"#b0a488");b.rect(14,29,6,3,"#a89c80");
 // carrinho de mão com tijolos
 b.rect(52,30,10,4,"#4a6a8a");b.rect(52,30,10,1,"#6a8aaa");for(let i=0;i<3;i++)b.rect(54+i*3,28,3,2,"#a85a44");b.disc(53,36,2,"#2b2024");b.set(53,36,"#8a8a96");b.line(58,34,60,38,"#3a2a22");b.line(62,34,63,38,"#3a2a22");

 // nível amarelo no chão
 b.rect(24,36,10,2,"#e8b83c");b.set(28,36,"#cfe6e8");b.set(29,36,"#cfe6e8");
 // operários anônimos
 place(b,WORKER[0],P.trowel(f%4),9,32); // desempenadeira
 place(b,WORKER[1],P.measure(f%2),40,32);
 b.rect(44,12,[3,5][f%2],1,"#e8b83c");
 place(b,WORKER[2],P.walk(f%4),19+((f%8)),37,false);
 light(b,[{x:32,y:10,r1:12,r2:32,col:"#ffe0a0"}],"#4a4440",0.18);
 return b}
// ---------- folha de animação ----------
function sheet(f){const b=new Buf(120,34);b.rect(0,0,120,34,"#3a2c30");
 const rows=[["walk",4],["trowel",4],["measure",2],["phone",2],["cross",1]];let x=6;
 const st=[WORKER[0],WORKER[1],WORKER[2]];
 // caminhando, rebocando, medindo, parado
 for(let i=0;i<4;i++){b.blit(person(WORKER[0],P.walk(i)),x-6+i*14-2,2);}
 for(let i=0;i<4;i++){b.blit(person(WORKER[1],P.trowel(i)),x+58+i*14-12,2)}
 return b}
