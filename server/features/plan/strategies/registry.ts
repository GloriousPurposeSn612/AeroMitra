import { PlanStrategy } from '../types.js';
import { OutdoorTimingStrategy } from './outdoorTiming.js';
import { CommuteAlternativeStrategy } from './commuteAlternative.js';
import { IndoorSourceControlStrategy } from './indoorSourceControl.js';
import { VentilationAndCleanAirRoomStrategy } from './cleanAirRoom.js';

export class StrategyRegistry {
  private strategies: PlanStrategy[] = [];

  constructor() {
    this.registerDefaults();
  }

  public register(strategy: PlanStrategy): void {
    this.strategies.push(strategy);
  }

  public getStrategies(): PlanStrategy[] {
    return [...this.strategies];
  }

  private registerDefaults(): void {
    this.register(new OutdoorTimingStrategy());
    this.register(new CommuteAlternativeStrategy());
    this.register(new IndoorSourceControlStrategy());
    this.register(new VentilationAndCleanAirRoomStrategy());
  }
}
