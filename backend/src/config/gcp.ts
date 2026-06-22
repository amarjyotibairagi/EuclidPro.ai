import textToSpeech from '@google-cloud/text-to-speech';
import { env } from './env.js';

const projectId = env.googleCloudProject;

// Singleton instance for Text-To-Speech
class TextToSpeechService {
  private static instance: textToSpeech.TextToSpeechClient;

  public static getInstance(): textToSpeech.TextToSpeechClient {
    if (!TextToSpeechService.instance) {
      TextToSpeechService.instance = new textToSpeech.TextToSpeechClient({
        projectId,
      });
    }
    return TextToSpeechService.instance;
  }
}

export const ttsClient = TextToSpeechService.getInstance();
