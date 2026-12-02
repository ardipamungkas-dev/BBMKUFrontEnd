import { onboarding } from "@/constants";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Image, Pressable, Text, TouchableOpacity, View } from "react-native";
import Swiper from "react-native-swiper";

const ModernButton = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: "#93c5fd" }}
    className="w-10/12 py-4 rounded-full bg-primary items-center justify-center shadow-lg shadow-primary/30 active:opacity-70"
  >
    <Text className="text-white text-lg font-semibold tracking-wide">
      {title}
    </Text>
  </Pressable>
);

export default function Onboarding() {
  const swiperRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isLastSlide = activeIndex === onboarding.length - 1;

  return (
    <View className="flex-1 bg-white">
      {/* Tombol Lewati */}
      <View className="w-full flex justify-end items-end p-5">
        <TouchableOpacity onPress={() => router.replace("/sign-in")}>
          <Text className="text-gray-600 text-base font-semibold">Lewati</Text>
        </TouchableOpacity>
      </View>

      {/* Swiper Onboarding */}
      <Swiper
        ref={swiperRef}
        loop={false}
        dot={
          <View className="w-[24px] h-[4px] mx-1 bg-gray-300/50 rounded-full" />
        }
        activeDot={
          <View className="w-[24px] h-[4px] mx-1 bg-primary rounded-full" />
        }
        onIndexChanged={(index) => setActiveIndex(index)}
      >
        {onboarding.map((item) => (
          <View
            key={item.id}
            className="flex flex-col items-center justify-center px-8 py-10"
          >
            <Image
              source={item.image}
              className="w-full h-[260px] mb-8"
              resizeMode="contain"
            />
            <Text className="text-3xl font-extrabold text-gray-900 text-center mb-3 leading-snug">
              {item.title}
            </Text>
            <Text className="text-base text-gray-500 font-medium text-center leading-6">
              {item.description}
            </Text>
          </View>
        ))}
      </Swiper>

      {/* Tombol Navigasi */}
      <View className="items-center mt-6 mb-10">
        <ModernButton
          title={isLastSlide ? "Mulai Sekarang" : "Lanjut"}
          onPress={() =>
            isLastSlide
              ? router.replace("/sign-in")
              : swiperRef.current?.scrollBy(1)
          }
        />
      </View>
    </View>
  );
}
