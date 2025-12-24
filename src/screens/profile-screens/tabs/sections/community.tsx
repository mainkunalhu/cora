import { FlatList } from 'react-native';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store/store';
import { getCreatedCommunities } from '../../../../services/community';
import { SmallLoadingScreen } from '../../../../components/loading-screens';
import { SmallErrorScreen } from '../../../../components/error-screens';
import SingleCommunityCard from '../../../../components/ui/communit-card';
import { SmallEmptyListScreen } from '../../../../components/empty-list';

const CommunityTabs = () => {
  const user = useSelector((state: RootState) => state.user);
  const { data, status } = useQuery({
    queryKey: ['user-community', user.user?.uid],
    queryFn: () => getCreatedCommunities(user.user?.uid || ''),
  });

  return (
    <FlatList
      ListFooterComponent={
        status === 'pending' ? (
          <SmallLoadingScreen />
        ) : status === 'error' ? (
          <SmallErrorScreen />
        ) : data.length <= 0 ? (
          <SmallEmptyListScreen />
        ) : null
      }
      data={data || []}
      renderItem={({ item }) => {
        return <SingleCommunityCard key={item.id} item={item} />;
      }}
    />
  );
};

export default CommunityTabs;
