import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  HasMany,
  Index
} from 'sequelize-typescript';
import { FRAClaim } from './FRAClaim';
import { Asset } from './Asset';

@Table({
  tableName: 'villages',
  timestamps: true
})
export class Village extends Model<Village> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column(DataType.STRING(100))
  name!: string;

  @Column(DataType.STRING(50))
  state!: string;

  @Column(DataType.STRING(50))
  district!: string;

  @Column(DataType.STRING(50))
  block!: string;

  @Column(DataType.STRING(50))
  panchayat!: string;

  @Column(DataType.STRING(10))
  pincode!: string;

  @Column(DataType.STRING(20))
  tribalGroup!: string;

  @Column(DataType.INTEGER)
  population!: number;

  @Column(DataType.INTEGER)
  totalHouseholds!: number;

  @Column(DataType.INTEGER)
  tribalHouseholds!: number;

  @Column(DataType.DECIMAL(10, 6))
  latitude!: number;

  @Column(DataType.DECIMAL(10, 6))
  longitude!: number;

  // PostGIS geometry column - commented out as PostGIS is not installed
  // @Column(DataType.GEOMETRY('POINT'))
  // @Index
  // geometry!: any;

  @Column(DataType.DECIMAL(10, 2))
  totalArea!: number;

  @Column(DataType.DECIMAL(10, 2))
  forestArea!: number;

  @Column(DataType.DECIMAL(10, 2))
  agriculturalArea!: number;

  @Column(DataType.STRING(20))
  waterAvailability!: string; // 'High', 'Medium', 'Low'

  @Column(DataType.STRING(20))
  connectivityStatus!: string; // 'Good', 'Moderate', 'Poor'

  @Column(DataType.TEXT)
  infrastructureDetails?: string;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @HasMany(() => FRAClaim)
  fraClaims!: FRAClaim[];

  @HasMany(() => Asset)
  assets!: Asset[];
}
