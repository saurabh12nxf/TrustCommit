import * as openpgp from 'openpgp';

export class VerificationService {
  /**
   * Verifies a single commit signature manually if needed.
   * Usually, git log %G? gives us the status, but we may want to verify
   * against specific trusted public keys using OpenPGP.js.
   */
  static async verifySignature(signedMessage: string, publicKeyArmored: string) {
    try {
      const message = await openpgp.readCleartextMessage({
        cleartextMessage: signedMessage
      });
      const publicKey = await openpgp.readKey({ armoredKey: publicKeyArmored });

      const verificationResult = await openpgp.verify({
        message,
        verificationKeys: publicKey
      });

      const { verified, keyID } = verificationResult.signatures[0];
      
      try {
        await verified; // throws on invalid signature
        return { isValid: true, keyID: keyID.toHex() };
      } catch (e) {
        return { isValid: false, error: (e as Error).message };
      }
    } catch (error) {
      return { isValid: false, error: 'Failed to parse signature or key' };
    }
  }

  /**
   * Calculate Trust Score for a contributor based on their commits.
   * Score = (valid_signed_commits / total_commits) * 100
   */
  static calculateTrustScore(totalCommits: number, validCommits: number): number {
    if (totalCommits === 0) return 0;
    return (validCommits / totalCommits) * 100;
  }
}
