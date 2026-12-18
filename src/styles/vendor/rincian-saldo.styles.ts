import { Platform, StatusBar, StyleSheet } from 'react-native';

const topInset = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 12;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: topInset,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerSpacer: {
    width: 38,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  heroCard: {
    backgroundColor: '#0284C7',
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  heroTopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroBadgeText: {
    color: '#E0F2FE',
    fontSize: 12,
    fontWeight: '600',
  },
  heroLabel: {
    color: '#E0F2FE',
    fontSize: 13,
    fontWeight: '500',
  },
  heroAmount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    marginTop: -6,
  },
  bankInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
  },
  bankIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankTextFlex: {
    flex: 1,
  },
  bankLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  bankValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  activePill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  withdrawButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  withdrawButtonText: {
    color: '#0284C7',
    fontSize: 15,
    fontWeight: '700',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryMiniCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  miniLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  miniValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  miniSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  miniSubGreen: {
    fontSize: 11,
    color: '#16A34A',
    fontWeight: '600',
  },
  mutationSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  mutationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mutationRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 4,
  },
  mutationIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mutationInfoFlex: {
    flex: 1,
    gap: 2,
  },
  mutationTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  mutationSub: {
    fontSize: 11,
    color: '#64748B',
  },
  mutationRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  mutationAmount: {
    fontSize: 13,
    fontWeight: '700',
  },
  mutationStatus: {
    fontSize: 11,
    color: '#64748B',
  },
});