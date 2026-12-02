  // Header.tsx

import { Image, Text, View } from "react-native";
import SignOutButton from "./SignOutButton";

  interface HeaderProps {
    userName: string;
  }

  const Header = ({ userName }: HeaderProps) => {
    return (
      <View className="flex-row justify-between items-center py-4 mb-3">
        {/* Left: Greeting */}
        <View className="flex-row items-center flex-1">
          <Image
            source={require("../assets/images/logo.png")}
            className="w-[65px] h-[65px] mr-3"
            resizeMode="contain"
          />
          <View>
            <Text className="text-sm text-textLight mb-0.5">Selamat datang,</Text>
            <Text className="text-lg font-semibold text-text">
              {userName || "Pengguna"}
            </Text>
          </View>
        </View>

        {/* Right: Buttons */}
        <View className="flex-row items-center">
          <SignOutButton />
        </View>
      </View>
    );
  };

  export default Header;