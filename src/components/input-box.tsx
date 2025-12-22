import { StyleSheet, Text, TextInput, View } from 'react-native';
import React from 'react';
import { Controller } from 'react-hook-form';
import { Colors, Fonts } from '../themes';
import { responsiveFontSize } from 'react-native-responsive-dimensions';

const InputBox = ({
  name,
  control,
  rules,
  placeholder,
  secureTextEntry,
  error,
}: any) => {
  return (
    <View style={styles.inputWrapper}>
      <Text style={styles.label}>{placeholder}</Text>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder={placeholder}
            placeholderTextColor={Colors.textSecondary}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry={secureTextEntry}
          />
        )}
      />
      {error && <Text style={styles.errorText}>{error.message}</Text>}
    </View>
  );
};

export default InputBox;

const styles = StyleSheet.create({
  inputWrapper: {
    marginBottom: responsiveFontSize(2),
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: responsiveFontSize(1.6),
    color: Colors.textPrimary,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: responsiveFontSize(1),
    paddingHorizontal: responsiveFontSize(2),
    paddingVertical: responsiveFontSize(1.5),
    color: Colors.textPrimary,
    fontFamily: Fonts.regular,
    fontSize: responsiveFontSize(1.8),
  },
  inputError: {
    borderColor: '#ff4444',
  },
  errorText: {
    color: '#ff4444',
    fontFamily: Fonts.regular,
    fontSize: responsiveFontSize(1.4),
    marginTop: 4,
    marginLeft: 4,
  },
});
