/** Shared health model used by characters, enemies and (later) bosses. */
export class Health {
  current: number;
  invulnerableUntil = 0;

  constructor(public readonly max: number) {
    this.current = max;
  }

  get isDead(): boolean {
    return this.current <= 0;
  }

  get ratio(): number {
    return this.max > 0 ? this.current / this.max : 0;
  }

  /** Applies damage unless dead or invulnerable. Returns the damage actually dealt. */
  damage(amount: number, now: number, invulnerabilityMs = 0): number {
    if (this.isDead || now < this.invulnerableUntil || amount <= 0) return 0;
    const dealt = Math.min(amount, this.current);
    this.current -= dealt;
    if (invulnerabilityMs > 0) this.invulnerableUntil = now + invulnerabilityMs;
    return dealt;
  }

  heal(amount: number): void {
    this.current = Math.min(this.max, this.current + amount);
  }

  reset(): void {
    this.current = this.max;
    this.invulnerableUntil = 0;
  }
}
