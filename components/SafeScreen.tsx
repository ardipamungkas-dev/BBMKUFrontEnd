import React, { ReactNode } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SafeScreenProps {
  children: ReactNode;
}

const SafeScreen: React.FC<SafeScreenProps> = ({ children }) => {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  return (
    <View
      className="flex-1 bg-white"
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        ...(isWeb
          ? {
              width: "100%",
              maxWidth: 430,
              minHeight: 0,
              alignSelf: "center",
              backgroundColor: "#ffffff",
            }
          : {}),
      }}
    >
      {children}
    </View>
  );
};

export default SafeScreen;
