import type { EventFormat } from '@/types';

export const DEMO_HYBRID_PLAN = `Monday - Hybrid Simulation
Warm-Up
- 10 min easy jog
- Dynamic mobility
Main Work
- 3 rounds: 500m row, 20 wall balls, 400m run
- Rest 2 min between rounds
Finisher
- 50 burpees for time

Tuesday - Easy Run
- 40 min easy pace
- 4 x 20 sec strides

Wednesday - Strength
Warm-Up
- Band activation
Main Work
- Back squat 4x6
- RDL 3x8
- Core circuit 3 rounds

Thursday - Rest / Mobility
- 30 min walk
- Stretching

Friday - Tempo Run
- 15 min warm-up
- 20 min tempo
- 10 min cool-down

Saturday - Long Hybrid
- 60 min race simulation
- Focus sled push and running transitions`;

export const DEMO_10K_PLAN = `Monday - Easy Run
- 35 min easy
- 4 x 20 sec pickups

Tuesday - Intervals
Warm-Up
- 10 min jog
Main Work
- 6 x 800m @ 10K pace, 90 sec rest
Cool-Down
- 10 min easy jog

Wednesday - Strength
- 30 min full-body strength

Thursday - Rest

Friday - Tempo
- 15 min warm-up
- 25 min tempo
- 10 min cool-down

Saturday - Long Run
- 75 min easy long run

Sunday - Recovery
- 30 min walk or mobility`;

export function getDemoPlanForFormat(format?: EventFormat): string {
  if (format === 'race_5k' || format === 'race_10k' || format === 'race_half_marathon' || format === 'race_marathon') {
    return DEMO_10K_PLAN;
  }
  return DEMO_HYBRID_PLAN;
}
