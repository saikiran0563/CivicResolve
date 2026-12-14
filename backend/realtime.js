// Rooms are assigned by the server after authentication; clients cannot choose them.
export const userRoom=id=>'user:'+String(id);
export const ADMIN_ROOM='role:admin';
export function issueRooms(issue){
  return [...new Set([ADMIN_ROOM,userRoom(issue.owner),...(issue.worker?[userRoom(issue.worker)]:[])])];
}
export function emitIssueChanged(io,issue){
  // Invalidation only: private report content is fetched through authorized REST APIs.
  io.to(issueRooms(issue)).emit('issues:changed');
}
export function notificationFilter(user){
  return user.role==='admin'?{}:user.role==='worker'?{worker:user._id}:{owner:user._id};
}
export function notificationPipeline(user){
  return [
    {$match:notificationFilter(user)},
    {$unwind:'$history'},
    ...(user.role==='worker'?[{$match:{'history.status':{$ne:'reported'}}}]:[]),
    {$sort:{'history.at':-1,'history._id':-1}},
    {$limit:50},
    {$project:{_id:'$history._id',issueId:'$_id',title:1,status:'$history.status',at:'$history.at'}}
  ];
}
