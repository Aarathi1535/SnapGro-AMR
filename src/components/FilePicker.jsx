import React from 'react';
import { Button, View, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function FilePicker({ image, setImage }) {
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.cancelled) setImage(result.uri);
  };

  return (
    <View style={{ marginVertical: 10 }}>
      <Button title="Pick Image" onPress={pickImage} />
      {image && <Image source={{ uri: image }} style={{ width: 150, height: 100, marginTop: 10 }} />}
    </View>
  );
}
