import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import CameraScreen from './screens/CameraScreen';
import PicturesScreen from './screens/PicturesScreen';
import QRScreen from './screens/QRScreen';

// Loo alumise navigatsioonimenüü navigator
const Tab = createBottomTabNavigator();

/**
 * Peamine rakenduse komponent
 * Seadistab kolme sakiga navigatsiooni: Kaamera, Pildid ja QR skänner
 */
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        id={undefined} // React Navigation v7 nõuab id omadust
        screenOptions={({ route }) => ({
          // Määra igale sakile õige ikoon vastavalt sellele, kas saki on aktiivne või mitte
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: any;

            // Vali ikoon vastavalt saki nimele
            if (route.name === 'Kaamera') {
              iconName = focused ? 'camera' : 'camera-outline';
            } else if (route.name === 'Pildid') {
              iconName = focused ? 'images' : 'images-outline';
            } else if (route.name === 'QR') {
              iconName = focused ? 'qr-code' : 'qr-code-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          // Navigatsiooni visuaalsed seaded
          tabBarActiveTintColor: '#2196F3', // Aktiivse saki värv
          tabBarInactiveTintColor: 'gray', // Mitteaktiivse saki värv
          headerStyle: {
            backgroundColor: '#2196F3', // Päise taustavärv
          },
          headerTintColor: '#fff', // Päise teksti värv
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
        {/* Kaamera ekraan - piltide tegemiseks */}
        <Tab.Screen
          name="Kaamera"
          component={CameraScreen}
          options={{
            title: 'Kaamera',
          }}
        />
        {/* Piltide galerii ekraan - salvestatud piltide vaatamiseks */}
        <Tab.Screen
          name="Pildid"
          component={PicturesScreen}
          options={{
            title: 'Pildid',
          }}
        />
        {/* QR koodi skänneri ekraan */}
        <Tab.Screen
          name="QR"
          component={QRScreen}
          options={{
            title: 'QR Skänner',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}