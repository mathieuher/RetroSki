import { Config } from '../config';
import { StockableGate } from '../models/stockable-gate';
import { StockableSlopeSection } from '../models/stockable-slope-section';
import { StockableTrack } from '../models/stockable-track';
import { TrackStyles } from '../models/track-styles.enum';
import { TrackBuilder } from './track-builder';
import { vec } from 'excalibur';

describe('TrackBuilder (non-regression)', () => {
    for (const style of Object.values(TrackStyles)) {
        it(`designs a consistent ${style} track`, () => {
            const gatesConfig = TrackBuilder.getGatesConfig(style);
            for (let run = 0; run < 5; run++) {
                const track = TrackBuilder.designTrack('test', style, 20);

                expect(track.builderVersion).toBe(Config.CURRENT_BUILDER_VERSION);
                expect(track.style).toBe(style);
                expect(track.gates.length).toBeGreaterThanOrEqual(gatesConfig.minNumber);
                expect(track.gates.length).toBeLessThanOrEqual(gatesConfig.maxNumber);
                expect(track.gates.filter(g => g.isFinal).length).toBe(1);
                expect(track.gates.at(-1)!.isFinal).toBeTrue();

                const ys = track.gates.map(g => g.y);
                expect(ys.every((y, i) => i === 0 || y < ys[i - 1])).toBeTrue();
                for (const gate of track.gates.filter(g => !g.isFinal)) {
                    expect(gate.width).toBeGreaterThan(0);
                }

                const sections = track.slopeSections;
                expect(sections.length).toBeGreaterThanOrEqual(3);
                expect(sections[0].incline).toBe(0);
                expect(sections.at(-1)!.incline).toBe(0);
                for (const section of sections.slice(1, -1)) {
                    expect(section.incline).toBeGreaterThanOrEqual(Config.SLOPE_CONFIG.minIncline);
                    expect(section.incline).toBeLessThanOrEqual(Config.SLOPE_CONFIG.maxIncline);
                }
                for (let i = 1; i < sections.length; i++) {
                    expect(sections[i].startY).toBe(sections[i - 1].endY);
                }
            }
        });
    }

    it('rebuilds a stored track without losing information (round trip)', () => {
        const track = TrackBuilder.designTrack('roundtrip', TrackStyles.GS, 18);
        const stored = JSON.parse(JSON.stringify(track.toStockable())) as StockableTrack;
        const rebuilt = TrackBuilder.buildTrack(stored);

        expect(rebuilt.gates.length).toBe(track.gates.length);
        expect(rebuilt.gates[3]).toEqual(jasmine.objectContaining({ x: track.gates[3].x, y: track.gates[3].y }));
        expect(rebuilt.gates[3] instanceof StockableGate).toBeTrue();
        expect(rebuilt.slopeSections).toEqual(JSON.parse(JSON.stringify(track.slopeSections)));
        expect(rebuilt.builderVersion).toBe(track.builderVersion);
        expect(rebuilt.fullName).toBe('Roundtrip - GS');
    });

    it('reads legacy tracks (no slope sections, no builder version)', () => {
        const legacy = new StockableTrack(
            'legacy',
            undefined,
            'old',
            TrackStyles.SL,
            new Date(0),
            [new StockableGate(0, -500, 'red', 100, 1, false), new StockableGate(0, -1000, 'blue', 100, 2, true)],
            []
        );
        const track = legacy.toTrack();
        expect(track.gatesNumber).toBe(2);
        expect(track.avgIncline).toBe(Config.SLOPE_CONFIG.defaultIncline);

        const basic = TrackBuilder.designBasicSlopeSections(1000);
        expect(basic.every(s => s.incline === 0 || s.incline === Config.SLOPE_CONFIG.defaultIncline)).toBeTrue();
        expect(basic.at(-1)).toEqual(jasmine.any(StockableSlopeSection));
        expect(new StockableSlopeSection(vec(0, 0), vec(0, -10), 5).endY).toBe(-10);
    });
});
