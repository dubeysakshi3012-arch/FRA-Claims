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

@Table({
  tableName: 'claim_holders',
  timestamps: true
})
export class ClaimHolder extends Model<ClaimHolder> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column(DataType.STRING(100))
  fullName!: string;

  @Column(DataType.STRING(50))
  fatherName?: string;

  @Column(DataType.STRING(50))
  motherName?: string;

  @Column(DataType.STRING(20))
  gender!: string;

  @Column(DataType.DATE)
  dateOfBirth!: Date;

  @Column(DataType.STRING(50))
  tribe!: string;

  @Column(DataType.STRING(20))
  caste?: string;

  @Column(DataType.STRING(20))
  religion?: string;

  @Column(DataType.STRING(20))
  maritalStatus?: string;

  @Column(DataType.STRING(100))
  occupation?: string;

  @Column(DataType.STRING(15))
  mobileNumber?: string;

  @Column(DataType.STRING(100))
  email?: string;

  @Column(DataType.STRING(20))
  aadhaarNumber?: string;

  @Column(DataType.STRING(20))
  rationCardNumber?: string;

  @Column(DataType.STRING(20))
  voterIdNumber?: string;

  @Column(DataType.STRING(100))
  address?: string;

  @Column(DataType.STRING(20))
  pincode?: string;

  @Column(DataType.STRING(50))
  bankAccountNumber?: string;

  @Column(DataType.STRING(50))
  bankName?: string;

  @Column(DataType.STRING(20))
  ifscCode?: string;

  @Column(DataType.STRING(20))
  familySize?: number;

  @Column(DataType.DECIMAL(10, 2))
  annualIncome?: number;

  @Column(DataType.STRING(20))
  educationLevel?: string;

  @Column(DataType.BOOLEAN)
  isHeadOfFamily!: boolean;

  @Column(DataType.STRING(100))
  familyHeadName?: string;

  @Column(DataType.JSON)
  familyMembers?: any;

  @Column(DataType.STRING(100))
  photoPath?: string;

  @Column(DataType.STRING(100))
  signaturePath?: string;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @HasMany(() => FRAClaim)
  fraClaims!: FRAClaim[];
}
