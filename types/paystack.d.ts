declare module "@paystack/inline-js" {
  type PaystackResponse = {
    reference: string;
    status: string;
    trans?: string;
    message?: string;
  };

  export default class PaystackPop {
    newTransaction(options: {
      key: string;
      email: string;
      amount: number;
      currency?: string;
      onSuccess?: (response: PaystackResponse) => void;
      onCancel?: () => void;
    }): void;
  }
}