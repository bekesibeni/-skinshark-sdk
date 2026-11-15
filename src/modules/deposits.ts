import type { HttpClient, RequestOptions } from '../internal/http.js';
import type {
  CryptoAddressQuery, CryptoAddressResponse, CryptoQuoteBody, CryptoQuoteResponse,
  CryptoVatDeclarationBody, CryptoVatDeclarationResponse,
} from '../types/api.js';

class CryptoDepositsModule {
  constructor(private readonly http: HttpClient) {}

  /**
   * The EVM address (same on every EVM chain) plus one per live family in `addresses`; idempotent.
   * Solana opens an account per coin, so it is listed only for `query.token`.
   */
  address(opts?: RequestOptions): Promise<CryptoAddressResponse>;
  address(query: CryptoAddressQuery, opts?: RequestOptions): Promise<CryptoAddressResponse>;
  address(
    first?: CryptoAddressQuery | RequestOptions,
    second?: RequestOptions,
  ): Promise<CryptoAddressResponse> {
    // `address(opts)` predates the query; only a first argument naming `token` is the query.
    const isQuery = second !== undefined || (first !== undefined && 'token' in first);
    const query = isQuery ? (first as CryptoAddressQuery | undefined) : undefined;
    const opts = isQuery ? second : (first as RequestOptions | undefined);
    return this.http.request<CryptoAddressResponse>('GET', 'user/wallet/deposit/crypto/address', { query, opts });
  }

  /**
   * Same address as `address()`, recording a VAT declaration on it. Deposits detected after the
   * call withhold the VAT inside what is left after the fee into the merchant's `vat` wallet.
   */
  declareVat(body: CryptoVatDeclarationBody, opts?: RequestOptions): Promise<CryptoVatDeclarationResponse> {
    return this.http.request<CryptoVatDeclarationResponse>('POST', 'user/wallet/deposit/crypto/address', { body, opts });
  }

  /** Per-chain receive + gas preview for the requested token + amount. */
  quote(body: CryptoQuoteBody, opts?: RequestOptions): Promise<CryptoQuoteResponse> {
    return this.http.request<CryptoQuoteResponse>('POST', 'user/wallet/deposit/crypto/quote', { body, opts });
  }
}

export class DepositsModule {
  readonly crypto: CryptoDepositsModule;

  constructor(http: HttpClient) {
    this.crypto = new CryptoDepositsModule(http);
  }
}
