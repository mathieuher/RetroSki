import type { Sound, SoundTrack } from 'excalibur';
import type { SettingsService } from '../../common/services/settings.service';

export class SoundPlayer {
    private settingsService: SettingsService;

    constructor(settingsService: SettingsService) {
        this.settingsService = settingsService;
    }

    public playSound(sound: Sound, volume: number, loop = false, playMultiple = true): void {
        const soundsEnabled = this.settingsService.getSettings().sound;
        if (soundsEnabled && (!sound.isPlaying || playMultiple)) {
            sound.loop = loop;
            sound.volume = volume;
            sound.play();
        } else if (soundsEnabled && sound.isPlaying && volume !== sound.volume) {
            sound.volume = volume;
        }
    }

    public startTrack(sound: Sound, volume: number, loop = false): SoundTrack | undefined {
        if (!this.settingsService.getSettings().sound) {
            return undefined;
        }
        return sound.start({ volume, loop }) ?? undefined;
    }

    public stopSound(sound: Sound): void {
        sound.stop();
    }
}
