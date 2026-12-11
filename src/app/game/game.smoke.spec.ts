import { firstValueFrom, timeout } from 'rxjs';
import { SettingsService } from '../common/services/settings.service';
import { Game } from './game';
import { RaceConfig } from './models/race-config';
import { SkierInfos } from './models/skier-infos';
import { TrackStyles } from './models/track-styles.enum';
import type { Race } from './scenes/race';
import { TrackBuilder } from './utils/track-builder';

describe('Game smoke test', () => {
    let canvas: HTMLCanvasElement;
    let game: Game | undefined;

    beforeEach(() => {
        canvas = document.createElement('canvas');
        canvas.id = 'game';
        document.body.appendChild(canvas);
    });

    afterEach(() => {
        game?.stop();
        canvas.remove();
    });

    it('loads resources, builds a race scene and moves the skier downhill', async () => {
        const settings = new SettingsService();
        settings.getSettings().sound = false;
        const track = TrackBuilder.designTrack('smoke', TrackStyles.GS, 20);
        game = new Game('race', new RaceConfig('', new SkierInfos('smoke', 'race'), track, 0), settings);

        game.initialize();
        await firstValueFrom(game.gameLoaded.pipe(timeout(30000)));

        const race = game.scenes['race'] as Race;
        for (let i = 0; i < 100 && !race.skier; i++) {
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        expect(race.skier).toBeDefined();
        const startY = race.skier!.pos.y;

        game.paused = false;
        race.skier!.racing = true;
        for (let i = 0; i < 120; i++) {
            race.update(game, 1000 / 60);
        }
        expect(race.skier!.speed).toBeGreaterThan(0);
        expect(race.skier!.pos.y).toBeLessThan(startY);
    }, 60000);
});
