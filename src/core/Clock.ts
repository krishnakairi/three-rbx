export class Clock {
	private startTime = 0;
	private oldTime = 0;
	private elapsedTime = 0;
	public running = false;

	constructor(public autoStart = true) {}

	public start(): void {
		this.startTime = os.clock();
		this.oldTime = this.startTime;
		this.elapsedTime = 0;
		this.running = true;
	}

	public getElapsedTime(): number {
		this.getDelta();
		return this.elapsedTime;
	}

	public getDelta(): number {
		let diff = 0;
		if (this.autoStart && !this.running) {
			this.start();
			return 0;
		}
		if (this.running) {
			const newTime = os.clock();
			diff = newTime - this.oldTime;
			this.oldTime = newTime;
			this.elapsedTime += diff;
		}
		return diff;
	}
}