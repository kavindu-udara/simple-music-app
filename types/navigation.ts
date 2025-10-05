// types/navigation.ts
export type RootStackParamList = {
  Home: undefined;
  Profile: undefined;
  Settings: undefined;
  Song: { id?: string }; // if you pass params, define them here
  Login: undefined;
  Register: undefined;
};
