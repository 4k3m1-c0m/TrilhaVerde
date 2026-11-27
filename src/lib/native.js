import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'

export async function getCurrentPosition() {
  const permissions = await Geolocation.checkPermissions()
  if (permissions.location !== 'granted' && permissions.coarseLocation !== 'granted') {
    const requested = await Geolocation.requestPermissions()
    if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
      throw new Error('Permissão de localização não autorizada.')
    }
  }

  const position = await Geolocation.getCurrentPosition({
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 0,
  })

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  }
}

export async function takePhoto() {
  const photo = await Camera.getPhoto({
    quality: 70,
    allowEditing: false,
    resultType: CameraResultType.Base64,
    source: CameraSource.Prompt,
    promptLabelHeader: 'Foto do ponto',
    promptLabelPhoto: 'Escolher da galeria',
    promptLabelPicture: 'Tirar foto',
  })

  if (!photo.base64String) throw new Error('Não foi possível carregar a foto.')
  return `data:image/${photo.format || 'jpeg'};base64,${photo.base64String}`
}
