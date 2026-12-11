import { Config } from '../config';
import { SkierInfos } from '../models/skier-infos';
import { TrackStyles } from '../models/track-styles.enum';
import { Skier } from './skier';

type Scenario = 'carve-left' | 'carve-right' | 'slide-left' | 'brake' | 'nothing';

const INTENTIONS: Record<Scenario, { left: number; right: number; brake: boolean }> = {
    'carve-left': { left: 1, right: 0, brake: false },
    'carve-right': { left: 0, right: 1, brake: false },
    'slide-left': { left: 1, right: 0, brake: true },
    brake: { left: 0, right: 0, brake: true },
    nothing: { left: 0, right: 0, brake: false }
};

const FREE_RIDE_TICKS = 45;
const SCENARIO_TICKS = 10;

// Runs the physics part of Skier.update (without engine, rendering or inputs)
const simulate = (style: TrackStyles, scenario: Scenario) => {
    const skier = new Skier(new SkierInfos('test', 'race'), Skier.getSkierConfig(style));
    // biome-ignore lint/suspicious/noExplicitAny: physics internals are private
    const s = skier as any;
    skier.racing = true;

    for (let i = 0; i < FREE_RIDE_TICKS + SCENARIO_TICKS; i++) {
        // Free ride for the first half to build speed, then apply the scenario
        const active = i >= FREE_RIDE_TICKS ? INTENTIONS[scenario] : INTENTIONS.nothing;
        s.skierIntentions.leftCarvingIntention = active.left;
        s.skierIntentions.rightCarvingIntention = active.right;
        s.skierIntentions.hasBrakingIntention = active.brake;
        const action = skier.getSkierCurrentAction();
        s.updateActionIntensity(action);
        const ratio = s.skierActionIntensity / Config.MAX_ANIMATION_INTENSITY;
        s.updateRotation(s.skierIntentions, ratio);
        s.updateSpeed(action, s.skierIntentions, null, ratio);
        s.updateVelocity(s.skierIntentions);
    }
    return { speed: skier.speed, rotation: skier.rotation, vx: skier.vel.x, vy: skier.vel.y };
};

// Frozen from the pre-migration behaviour (Excalibur 0.32.0)
const EXPECTED: Record<string, { speed: number; rotation: number; vx: number; vy: number }> = {
    'DH/brake': { speed: 12.042287149401485, rotation: 0, vx: 0, vy: -50.57760602748624 },
    'DH/carve-left': {
        speed: 18.00972171010974,
        rotation: 6.225393601724592,
        vx: -2.765116979907471,
        vy: -73.08053768254659
    },
    'DH/carve-right': {
        speed: 18.00972171010974,
        rotation: 0.057791705454992126,
        vx: 2.7651169799073947,
        vy: -73.08053768254666
    },
    'DH/nothing': { speed: 18.530151416766113, rotation: 0, vx: 0, vy: -77.82663595041768 },
    'DH/slide-left': {
        speed: 12.49466921615882,
        rotation: 6.2211487218380235,
        vx: -1.7906710155809824,
        vy: -50.81958198973651
    },
    'GS/brake': { speed: 11.932963199260183, rotation: 0, vx: 0, vy: -50.11844543689277 },
    'GS/carve-left': {
        speed: 17.887150947483377,
        rotation: 6.190611938887205,
        vx: -4.399144565067278,
        vy: -71.05275197473826
    },
    'GS/carve-right': {
        speed: 17.887150947483377,
        rotation: 0.09257336829238128,
        vx: 4.399144565067289,
        vy: -71.05275197473826
    },
    'GS/nothing': { speed: 18.408875900877998, rotation: 0, vx: 0, vy: -77.3172787836876 },
    'GS/slide-left': {
        speed: 12.381037005621762,
        rotation: 6.177269920966031,
        vx: -3.029418210217293,
        vy: -49.19533856229909
    },
    'SG/brake': { speed: 12.014797969733445, rotation: 0, vx: 0, vy: -50.46215147288047 },
    'SG/carve-left': {
        speed: 17.978872160801544,
        rotation: 6.2144850996118155,
        vx: -3.2814174992621683,
        vy: -72.47291353901262
    },
    'SG/carve-right': {
        speed: 17.978872160801544,
        rotation: 0.06870020756777073,
        vx: 3.281417499262183,
        vy: -72.47291353901261
    },
    'SG/nothing': { speed: 18.499657251210085, rotation: 0, vx: 0, vy: -77.69856045508236 },
    'SG/slide-left': {
        speed: 12.465555514659949,
        rotation: 6.200606124038552,
        vx: -2.3780740596619583,
        vy: -50.15341273595886
    },
    'SL/brake': { speed: 11.868170498131816, rotation: 0, vx: 0, vy: -49.84631609215363 },
    'SL/carve-left': {
        speed: 17.813456679671685,
        rotation: 6.164845253085083,
        vx: -5.60042469071479,
        vy: -69.63093963729257
    },
    'SL/carve-right': {
        speed: 17.813456679671685,
        rotation: 0.11834005409450121,
        vx: 5.600424690714711,
        vy: -69.63093963729264
    },
    'SL/nothing': { speed: 18.33699885638228, rotation: 0, vx: 0, vy: -77.01539519680558 },
    'SL/slide-left': {
        speed: 12.311064228471135,
        rotation: 6.138190076001916,
        vx: -4.123751358948677,
        vy: -47.88818146425592
    }
};

describe('Skier physics (non-regression)', () => {
    for (const style of Object.values(TrackStyles)) {
        for (const scenario of Object.keys(INTENTIONS) as Scenario[]) {
            it(`${style} / ${scenario}`, () => {
                const result = simulate(style, scenario);
                const expected = EXPECTED[`${style}/${scenario}`];
                expect(result.speed).toBeCloseTo(expected.speed, 6);
                expect(result.rotation).toBeCloseTo(expected.rotation, 6);
                expect(result.vx).toBeCloseTo(expected.vx, 6);
                expect(result.vy).toBeCloseTo(expected.vy, 6);
            });
        }
    }

    it('stays at rest speed bounds and never goes backwards', () => {
        for (const style of Object.values(TrackStyles)) {
            const result = simulate(style, 'brake');
            expect(result.speed).toBeGreaterThanOrEqual(0);
            expect(result.vy).toBeLessThanOrEqual(0);
        }
    });
});
