import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createContext, PropsWithChildren, useCallback, useContext, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type AlertButton = {
  text: string;
  onPress?: () => void | Promise<void>;
  style?: 'default' | 'cancel' | 'destructive';
};

type AlertMessage = {
  title: string;
  message: string;
  buttons: AlertButton[];
};

type ShowAlert = (title: string, message?: string, buttons?: AlertButton[]) => void;

const AlertContext = createContext<ShowAlert | null>(null);

export function AppAlertProvider({ children }: PropsWithChildren) {
  const [alert, setAlert] = useState<AlertMessage | null>(null);

  const showAlert = useCallback<ShowAlert>((title, message = '', buttons) => {
    setAlert({
      title,
      message,
      buttons: buttons?.length ? buttons : [{ text: 'Mengerti' }],
    });
  }, []);

  const closeAlert = () => setAlert(null);
  const title = alert?.title.toLowerCase() ?? '';
  const isSuccess = /berhasil|tersimpan|sukses/.test(title);
  const isError = /gagal|error|tidak valid/.test(title);
  const toneColor = isSuccess ? '#15803D' : isError ? '#B91C1C' : '#0369A1';
  const toneBackground = isSuccess ? '#DCFCE7' : isError ? '#FEE2E2' : '#E0F2FE';
  const iconName = isSuccess
    ? 'check-circle-outline'
    : isError
      ? 'alert-circle-outline'
      : 'information-outline';
  const primaryIndex = alert?.buttons.reduce(
    (last, button, index) => (button.style === 'cancel' ? last : index),
    -1
  );

  return (
    <AlertContext.Provider value={showAlert}>
      {children}
      <Modal
        visible={alert !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeAlert}
      >
        <View style={styles.overlay}>
          <View style={styles.card}>
            <View style={[styles.iconCircle, { backgroundColor: toneBackground }]}>
              <MaterialCommunityIcons name={iconName} size={28} color={toneColor} />
            </View>
            <Text style={styles.title}>{alert?.title}</Text>
            {alert?.message ? <Text style={styles.message}>{alert.message}</Text> : null}

            <View style={styles.actions}>
              {alert?.buttons.map((button, index) => {
                const isCancel = button.style === 'cancel';
                const isDestructive = button.style === 'destructive';
                const isPrimary = !isCancel && !isDestructive && index === primaryIndex;

                return (
                  <TouchableOpacity
                    key={`${button.text}-${index}`}
                    activeOpacity={0.82}
                    style={[
                      styles.button,
                      isCancel && styles.cancelButton,
                      isDestructive && styles.destructiveButton,
                      isPrimary && styles.primaryButton,
                      !isCancel && !isDestructive && !isPrimary && styles.secondaryButton,
                    ]}
                    onPress={() => {
                      closeAlert();
                      void button.onPress?.();
                    }}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        isCancel && styles.cancelText,
                        isDestructive && styles.filledButtonText,
                        isPrimary && styles.filledButtonText,
                      ]}
                    >
                      {button.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  const showAlert = useContext(AlertContext);
  if (!showAlert) throw new Error('useAppAlert harus dipakai di dalam AppAlertProvider.');
  return showAlert;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  card: {
    width: '100%',
    maxWidth: 380,
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  actions: {
    width: '100%',
    gap: 8,
    marginTop: 20,
  },
  button: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#0369A1',
  },
  secondaryButton: {
    backgroundColor: '#F1F5F9',
  },
  destructiveButton: {
    backgroundColor: '#B91C1C',
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  filledButtonText: {
    color: '#FFFFFF',
  },
  cancelText: {
    color: '#64748B',
  },
});
