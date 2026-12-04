import { Membership } from '../../src/modern/model/Membership';
import { MembershipPeriod } from '../../src/modern/model/MembershipPeriod';
import { HttpErrorHandler } from '../../src/modern/utils/error.handler';
import { IEntityFactory } from '../../src/modern/utils/factory/IEntityFactory';
import { ClassRegistry } from '../../src/modern/utils/factory/impl/ClassRegistry';
import { IValidator } from '../../src/modern/utils/validators/IValidator';
import { MembershipValidator } from '../../src/modern/utils/validators/MembershipValidator';
import { loadTestJson } from './helpers/loadTestPayload.helper'

export const membershipCreationValidatorTestCase = () => {

  const EXPECTED_HTTP_ERROR_CODE = 400;
  const membershipValidator: IValidator = new MembershipValidator();

  describe("Cash method validation", () => {

    beforeAll(async () => { });

    afterAll(async () => { });

    it('should validate recurring price gt 100 for cash mayment method', () => {
      const membership = loadTestJson(__dirname, 'cashPriceBelow100.json');

      try {
        membershipValidator.isValid(membership);
      } catch (error) {
        expect((error as HttpErrorHandler).message).toEqual(MembershipValidator.ERROR_MESSAGES.CASH_PRICE_BELOW_MINIMUM);
        expect((error as HttpErrorHandler).statusCode).toEqual(EXPECTED_HTTP_ERROR_CODE);
      }

    });
  });

  describe("Monthly billing interval validation", () => {

    beforeAll(async () => { });

    afterAll(async () => { });

    it('should validate billing period gt 12 for monthly billing interval', () => {
      const membership = loadTestJson(__dirname, 'billingPeriodsMoreThan12Months.json');

      try{
        membershipValidator.isValid(membership);
      } catch(error) {
        expect((error as HttpErrorHandler).message).toEqual(MembershipValidator.ERROR_MESSAGES.MONTHLY_BILLING_EXCEEDS_MAX);
        expect((error as HttpErrorHandler).statusCode).toEqual(EXPECTED_HTTP_ERROR_CODE);
      }
    });

  it('should validate billing period lt 6 for monthly billing interval', () => {
      const membership = loadTestJson(__dirname, 'billingPeriodsLessThan6Months.json');

      try{
        membershipValidator.isValid(membership);
      } catch(error) {
        expect((error as HttpErrorHandler).message).toEqual(MembershipValidator.ERROR_MESSAGES.MONTHLY_BILLING_BELOW_MIN);
        expect((error as HttpErrorHandler).statusCode).toEqual(EXPECTED_HTTP_ERROR_CODE);
      }
    });    
  });

  describe("Yearly billing interval validation", () => {

    beforeAll(async () => { });

    afterAll(async () => { });

    it('should validate billing period gt 10 years', () => {
      const membership = loadTestJson(__dirname, 'billingPeriodsMoreThan10Years.json');

      try{
        membershipValidator.isValid(membership);
      } catch(error) {
        expect((error as HttpErrorHandler).message).toEqual(MembershipValidator.ERROR_MESSAGES.YEARLY_BILLING_EXCEEDS_MAX);
        expect((error as HttpErrorHandler).statusCode).toEqual(EXPECTED_HTTP_ERROR_CODE);
      }
    });

  it('should validate billing period lt 3 years', () => {
      const membership = loadTestJson(__dirname, 'billingPeriodsLessThan3Years.json');

      try{
        membershipValidator.isValid(membership);
      } catch(error) {
        expect((error as HttpErrorHandler).message).toEqual(MembershipValidator.ERROR_MESSAGES.YEARLY_BILLING_BELOW_MIN);
        expect((error as HttpErrorHandler).statusCode).toEqual(EXPECTED_HTTP_ERROR_CODE);
      }
    });    
  });  

  describe("Weekly billing interval validation", () => {

    it('should accept the weekly billing interval', () => {
      const membership = loadTestJson(__dirname, 'weeklyBillingInterval.json');

      expect(membershipValidator.isValid(membership)).toBe(true);
    });

    it('should calculate validUntil and periods in weeks', () => {
      const membership = loadTestJson(__dirname, 'weeklyBillingInterval.json');
      const membershipFactory = ClassRegistry.create<IEntityFactory>("MembershipFactory", undefined);
      const membershipPeriodFactory = ClassRegistry.create<IEntityFactory>("MembershipPeriodFactory", undefined);

      const created = membershipFactory.createEntity(membership) as Membership;
      const periods = membershipPeriodFactory.createEntity(created) as MembershipPeriod[];

      expect(created.validUntil).toEqual(new Date("2025-06-15T06:03:01.423Z"));
      expect(periods).toHaveLength(4);
      expect(periods[0].end).toEqual(new Date("2025-05-25T06:03:01.423Z"));
    });
  });

  describe("Invalid billing interval validation", () => {

    it('should reject an unknown billing interval', () => {
      const membership = loadTestJson(__dirname, 'invalidBillingInterval.json');

      expect(() => membershipValidator.isValid(membership)).toThrow(
        expect.objectContaining({
          message: MembershipValidator.ERROR_MESSAGES.INVALID_BILLING_INTERVAL,
          statusCode: EXPECTED_HTTP_ERROR_CODE
        })
      );
    });
  });
};