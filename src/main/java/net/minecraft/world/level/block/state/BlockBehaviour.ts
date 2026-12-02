export interface BlockProperties {
  isAir?: boolean;
  canOcclude?: boolean;
  transparent?: boolean;
  cutout?: boolean;
  breakable?: boolean;
  blockHeight?: number;
  biomeGrassTint?: number;
  displayName?: string;
}

export class BlockBehaviour {
  public readonly isAir: boolean;
  public readonly canOcclude: boolean;
  public readonly transparent: boolean;
  public readonly cutout: boolean;
  public readonly breakable: boolean;
  public readonly blockHeight: number;
  public readonly biomeGrassTint: number;
  public readonly displayName: string;

  protected constructor(idName: string, props: BlockProperties = {}) {
    this.isAir = props.isAir ?? false;
    this.canOcclude = props.canOcclude ?? !this.isAir;
    this.transparent = props.transparent ?? false;
    this.cutout = props.cutout ?? false;
    this.breakable = props.breakable ?? true;
    this.blockHeight = props.blockHeight ?? 1.0;
    this.biomeGrassTint = props.biomeGrassTint ?? 0x7cbd6b;
    this.displayName = props.displayName ?? idName;
  }
}
