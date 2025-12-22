import * as Keychain from 'react-native-keychain';

export const storeUserSession = async (user: any) => {
  try {
    await Keychain.setGenericPassword('currentUser', JSON.stringify(user));
  } catch (error) {
    console.error('Could not save user to keychain', error);
  }
};

export const retrieveUserSession = async () => {
  try {
    const credentials = await Keychain.getGenericPassword();
    if (credentials) {
      return JSON.parse(credentials.password);
    }
    return null;
  } catch (error) {
    console.error('Could not load user from keychain', error);
    return null;
  }
};

export const clearUserSession = async () => {
  try {
    await Keychain.resetGenericPassword();
  } catch (error) {
    console.error('Could not clear user from keychain', error);
  }
};
