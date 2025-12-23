import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import React from 'react';
import Lucide from '@react-native-vector-icons/lucide';
import { Colors } from '../../../themes';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../types/navigation-types';
import HeaderCard from '../../../components/ui/header-card';
import { useQuery } from '@tanstack/react-query';
import { getPaginatedCommunities } from '../../../services/community';
import { SmallLoadingScreen } from '../../../components/loading-screens';
import { SmallErrorScreen } from '../../../components/error-screens';
import SingleCommunityCard from '../../../components/ui/communit-card';

const CommunityScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const handleCreate = () => {
    navigation.navigate('create-community');
  };

  const { data, status } = useQuery({
    queryKey: ['explore-community'],
    queryFn: () => getPaginatedCommunities(20, null),
  });

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <HeaderCard subTitle="Discovery" title="Explore Community" />
        }
        ListFooterComponent={
          status === 'pending' ? (
            <SmallLoadingScreen />
          ) : status === 'error' ? (
            <SmallErrorScreen />
          ) : null
        }
        data={data?.data || []}
        renderItem={({ item }) => {
          return <SingleCommunityCard key={item.id} item={item} />;
        }}
      />

      <Pressable style={styles.createBtn} onPress={handleCreate}>
        <Lucide
          name="circle-fading-plus"
          color={Colors.highlight}
          size={responsiveFontSize(6)}
        />
      </Pressable>
    </View>
  );
};

export default CommunityScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    position: 'relative',
  },
  createBtn: {
    position: 'absolute',
    bottom: responsiveFontSize(4),
    right: responsiveFontSize(3),
  },
});
