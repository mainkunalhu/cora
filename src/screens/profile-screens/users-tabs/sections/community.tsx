import { FlatList } from 'react-native';
import React, { memo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getCreatedCommunities } from '../../../../services/community';
import { SmallLoadingScreen } from '../../../../components/loading-screens';
import { SmallErrorScreen } from '../../../../components/error-screens';
import SingleCommunityCard from '../../../../components/ui/communit-card';
import { SmallEmptyListScreen } from '../../../../components/empty-list';

const CommunityTabs = ({ id }: { id: string }) => {
  const { data, status } = useQuery({
    queryKey: ['user-community', id],
    queryFn: () => getCreatedCommunities(id || ''),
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

export default memo(CommunityTabs);
