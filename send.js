const {initializeApp,cert,getApps}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
module.exports=async(req,res)=>{
  const {room,from,n}=req.body||{};
  if(req.method!=='POST'||typeof room!=='string'||!/^[\w-]{20,64}$/.test(room)||!['a','b'].includes(from)||!Number.isInteger(n)||n<1||n>9999)return res.status(400).json({pushed:false});
  try{
    if(!getApps().length)initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const to=from==='a'?'b':'a';
    const d=(await getFirestore().doc('rooms/'+room).get()).data();
    const token=d&&d['token_'+to];
    if(!token)return res.json({pushed:false});
    const who=(d.names&&d.names[from])||'Someone';
    await getMessaging().send({token,data:{title:who+' sent u '+n+(n>1?' kisses':' kiss'),url:'/#r='+room+'&s='+to},webpush:{headers:{Urgency:'high'}}});
    res.json({pushed:true});
  }catch(e){console.error(e);res.status(500).json({pushed:false})}
};
