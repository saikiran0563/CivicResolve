// Runs only for a fresh deployment database volume.
const user=process.env.MONGO_APP_USER;
const password=process.env.MONGO_APP_PASSWORD;
if(!user||!password)throw Error('Missing application database credentials');
db.getSiblingDB('civicresolve').createUser({user,pwd:password,roles:[{role:'readWrite',db:'civicresolve'}]});
