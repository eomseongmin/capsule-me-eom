import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { trackEvent } from "@/lib/analytics";
import { parseCapsuleMood, type CapsuleMood } from "@/lib/capsule-mood";
import { db } from "@/lib/firebase";
import type { CapsuleWeather } from "@/lib/kma";
import { getSupabase } from "@/lib/supabase";

export type CreatedCapsule = {
  id: string;
  recipient: string;
  openAt: string;
  photoUrls: string[];
  weather: CapsuleWeather | null;
  mood: CapsuleMood | null;
};

function fileExtension(file: File) {
  const name = file.name;
  const dot = name.lastIndexOf(".");
  if (dot === -1) return "bin";
  return name.slice(dot + 1).toLowerCase() || "bin";
}

export async function createCapsule(input: {
  uid: string;
  recipient: string;
  letter: string;
  openAt: string;
  files: File[];
  weather: CapsuleWeather | null;
  refreshWeather: () => Promise<CapsuleWeather | null>;
  onProgress: (message: string) => void;
}): Promise<CreatedCapsule> {
  const supabase = getSupabase();
  const timestamp = Date.now();
  const photoPaths: string[] = [];
  const photoUrls: string[] = [];

  if (input.files.length > 0) {
    input.onProgress(`사진 올리는 중 (0/${input.files.length})`);
  } else {
    input.onProgress("캡슐 묻는 중");
  }

  for (let i = 0; i < input.files.length; i += 1) {
    const file = input.files[i];
    const path = `${input.uid}/${timestamp}-${i}.${fileExtension(file)}`;

    const { error } = await supabase.storage.from("capsules").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "application/octet-stream",
    });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage.from("capsules").getPublicUrl(path);
    photoPaths.push(path);
    photoUrls.push(data.publicUrl);
    input.onProgress(`사진 올리는 중 (${i + 1}/${input.files.length})`);
  }

  input.onProgress("오늘 날씨 담는 중");
  let weather: CapsuleWeather | null = input.weather;

  if (!weather) {
    try {
      weather = await input.refreshWeather();
    } catch (weatherError) {
      console.error(weatherError);
    }
  }

  input.onProgress("그날의 한마디 만드는 중");
  let mood: CapsuleMood | null = null;

  try {
    const moodResponse = await fetch("/api/capsule-mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weather,
        recipient: input.recipient,
        letter: input.letter,
      }),
    });
    const moodData = await moodResponse.json();
    mood = parseCapsuleMood(moodData);
  } catch (moodError) {
    console.error(moodError);
  }

  input.onProgress("캡슐 저장하는 중");

  const docRef = await addDoc(collection(db, "capsules"), {
    uid: input.uid,
    recipient: input.recipient,
    letter: input.letter,
    openAt: Timestamp.fromDate(new Date(input.openAt)),
    photoUrls,
    photoPaths,
    photoCount: photoUrls.length,
    createdAt: serverTimestamp(),
    weather,
    mood,
  });

  trackEvent("capsule_created", {
    photo_count: photoUrls.length,
    has_weather: Boolean(weather),
    has_mood: Boolean(mood),
  });

  return {
    id: docRef.id,
    recipient: input.recipient,
    openAt: input.openAt,
    photoUrls,
    weather,
    mood,
  };
}
