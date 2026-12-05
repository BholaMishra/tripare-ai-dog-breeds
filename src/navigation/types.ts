import type { NativeStackScreenProps } from '@react-navigation/native-stack';
export type RootStackParamList = {
  Breeds: undefined;
  BreedDetail: { breedId: string };
};
export type BreedDetailProps = NativeStackScreenProps<
  RootStackParamList,
  'BreedDetail'
>;
