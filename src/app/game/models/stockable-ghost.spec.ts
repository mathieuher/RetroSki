import { SkierActions } from './skier-actions.enum';
import { StockableGhost } from './stockable-ghost';

describe('StockableGhost (stored format compatibility)', () => {
    const stored = JSON.parse(
        JSON.stringify({
            trackId: 'track1',
            eventId: 'event1',
            rider: 'rider',
            totalTime: 62340,
            timedSectors: [{ time: 20000 }, { time: 41000 }],
            positions: [
                { x: 0, y: 0, rotation: 0, action: SkierActions.NOTHING, incline: 17 },
                { x: 1.5, y: -3, rotation: 0.1, action: SkierActions.CARVE_RIGHT, incline: 20 }
            ]
        })
    );

    it('reads a stored ghost through its helpers', () => {
        const ghost = Object.assign(new StockableGhost(), stored) as StockableGhost;
        expect(ghost.formattedTime).toBe('01:02:34');
        expect(ghost.getSectorTime(2)).toBe(41000);
        expect(ghost.getSectorTime(3)).toBeUndefined();
        expect(ghost.positions![1].action).toBe(SkierActions.CARVE_RIGHT);
    });

    it('duplicates positions without sharing the array', () => {
        const ghost = Object.assign(new StockableGhost(), stored) as StockableGhost;
        const copy = StockableGhost.duplicate(ghost);
        copy.positions!.pop();
        expect(ghost.positions!.length).toBe(2);
    });
});
