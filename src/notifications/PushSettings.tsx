import {responseErrorMessage} from '../apiErrors';
import React, {useEffect,useState} from 'react';
import {View,Text,Button,Platform,Linking} from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import {getGatewayBaseUrl} from '../api/gatewayConfig';

Notifications.setNotificationHandler({handleNotification:async()=>({shouldPlaySound:true,shouldSetBadge:false,shouldShowBanner:true,shouldShowList:true})});
const tokenKey='gha.push.token';
const installationKey='gha.push.installation';
async function subscription(method:'PUT'|'DELETE',token:string){
 const session=await SecureStore.getItemAsync('gha.session.token');
 if(!session)throw new Error('Please sign in again.');
 const response=await fetch(getGatewayBaseUrl()+'/api/v1/users/me/push-devices',{method,headers:{Authorization:`Bearer ${session}`,'Content-Type':'application/json'},body:JSON.stringify({installationId:await SecureStore.getItemAsync(installationKey),token,platform:Platform.OS}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error(await responseErrorMessage(response, 'Could not save notification settings. Please retry.'));
 if(method==='PUT'){
  const result=await response.json() as {installationId:string};
  await SecureStore.setItemAsync(installationKey,result.installationId);
 }
}
/** Detach before clearing the login session so this installation no longer belongs to the user. */
export async function unregisterPush(){const token=await SecureStore.getItemAsync(tokenKey);const installation=await SecureStore.getItemAsync(installationKey);if(token||installation){await subscription('DELETE',token??'');await SecureStore.deleteItemAsync(tokenKey);}}
export default function PushSettings(){
 const [status,setStatus]=useState('Tap Enable notifications to receive updates.'),[busy,setBusy]=useState(false),[token,setToken]=useState('');
 async function register(request:boolean){
  if(Platform.OS==='web'){setStatus('Push notifications require the installed mobile app.');return;}
  setBusy(true);
  try{
   if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('default',{name:'GHA updates',importance:Notifications.AndroidImportance.DEFAULT});
   let permission=await Notifications.getPermissionsAsync();
   if(!permission.granted&&request&&permission.canAskAgain)permission=await Notifications.requestPermissionsAsync();
   if(!permission.granted){await unregisterPush();setStatus('Notifications are off. Enable them in device Settings.');return;}
   const projectId=Constants.expoConfig?.extra?.eas?.projectId??Constants.easConfig?.projectId;
   if(!projectId)throw new Error('Notification setup is incomplete: link this app to its EAS project and rebuild.');
   const value=(await Notifications.getExpoPushTokenAsync({projectId})).data;
   await subscription('PUT',value);await SecureStore.setItemAsync(tokenKey,value);setToken(value);setStatus('Notifications enabled and registered.');
  }catch(e){setStatus(e instanceof Error?e.message:'Notification registration failed.');}finally{setBusy(false);}
 }
 useEffect(()=>{
  void register(false);
  const listener=Notifications.addPushTokenListener(()=>{void register(false);});
  return ()=>listener.remove();
 },[]);
 return <View style={{padding:16,gap:12}}><Text style={{fontSize:18,fontWeight:'600'}}>Notifications</Text><Text>{status}</Text><Button title="Enable / retry notifications" disabled={busy} onPress={()=>void register(true)}/><Button title="Open device settings" onPress={()=>void Linking.openSettings()}/>{__DEV__&&token?<Text selectable>{token}</Text>:null}</View>;
}
