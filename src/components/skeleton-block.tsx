import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type SkeletonBlockProps = {
  style?: StyleProp<ViewStyle>;
};

export function SkeletonBlock({ style }: SkeletonBlockProps) {
  return <View accessible={false} style={[styles.block, style]} />;
}

export function OrderListSkeleton() {
  return (
    <View style={{ gap: 12, paddingBottom: 32 }}>
      {[0, 1, 2].map((item) => (
        <View
          key={item}
          style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, gap: 14 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <SkeletonBlock style={{ width: '42%', height: 18 }} />
            <SkeletonBlock style={{ width: 112, height: 24, borderRadius: 12 }} />
          </View>
          <SkeletonBlock style={{ width: '78%', height: 14 }} />
          <SkeletonBlock style={{ width: '54%', height: 14 }} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <SkeletonBlock style={{ flex: 1, height: 48, borderRadius: 10 }} />
            <SkeletonBlock style={{ flex: 1, height: 48, borderRadius: 10 }} />
            <SkeletonBlock style={{ flex: 1, height: 48, borderRadius: 10 }} />
          </View>
          <SkeletonBlock style={{ width: '100%', height: 42, borderRadius: 10 }} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
  },
});
