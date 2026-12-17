import React, {useEffect, useState} from 'react';
import {Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useAssets} from 'expo-asset';

// Keep this explicit order aligned with the numbered artwork supplied for startup.
const screens = [
  require('../assets/splash/screen-1.png'),
  require('../assets/splash/screen-2.png'),
  require('../assets/splash/screen-3.png'),
  require('../assets/splash/screen-4.png'),
];

/** Startup artwork shown once per app launch, before login or the restored session. */
export default function StartupScreens({onComplete}: {onComplete: () => void}) {
  const [assets, error] = useAssets(screens);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const next = () => {
    if (index === screens.length - 1) onComplete();
    else { setLoaded(false); setIndex(value => value + 1); }
  };
  useEffect(() => {
    if (error) onComplete();
  }, [error, onComplete]);
  useEffect(() => {
    if (!assets || !loaded) return;
    const timer = setTimeout(() => {
      if (index === screens.length - 1) onComplete();
      else { setLoaded(false); setIndex(value => value + 1); }
    }, 2000);
    return () => clearTimeout(timer);
  }, [assets, loaded, index, onComplete]);
  return <SafeAreaView style={styles.screen}>
    <View style={styles.artwork}>
      {assets ? <Image key={index} source={screens[index]} resizeMode="contain" style={styles.image}
        accessibilityLabel={`GHA introduction, screen ${index + 1} of 4`}
        onLoad={() => setLoaded(true)} onError={next}/> : null}
    </View>
    <View style={styles.footer}>
      <TouchableOpacity accessibilityRole="button" onPress={onComplete} style={styles.button}><Text style={styles.text}>Skip</Text></TouchableOpacity>
      <Text accessibilityLabel={`Screen ${index + 1} of 4`} style={styles.text}>{index + 1} / 4</Text>
      <TouchableOpacity accessibilityRole="button" onPress={next} style={styles.button}><Text style={styles.text}>{index === 3 ? 'Continue' : 'Next'}</Text></TouchableOpacity>
    </View>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:'#ffffff'},artwork:{flex:1},image:{width:'100%',height:'100%'},
  footer:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20,paddingBottom:16},
  button:{minHeight:48,minWidth:64,alignItems:'center',justifyContent:'center'},text:{color:'#582080',fontSize:16},
});
