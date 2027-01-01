import * as vscode from 'vscode';
import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import { buildCreateBody } from './createBody';

export interface SnippetOptions {
  content: string;
  language?: string;
  fileName?: string;
  visibility: 'public' | 'password' | 'burn';
  expiry: '1h' | '6h' | '1d' | '3d' | '1w' | '2w' | 'never';
  password?: string;
}

export interface CreateSnippetResponse {
  id: string;
  url: string;
}

export interface GetSnippetResponse {
  id?: string;
  content?: string;
  language?: string;
  title?: string;
  requiresPassword?: boolean;
}

function getApiUrl(): string {
  const config = vscode.workspace.getConfiguration('snipit');
  return config.get<string>('apiUrl', 'https://snipit.sh');
}

function makeRequest<T>(
  method: string,
  url: string,
  data?: unknown
): Promise<T> {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const protocol = parsedUrl.protocol === 'https:' ? https : http;
    
    const options: https.RequestOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'snipit-vscode/0.1.2'
      }
    };
    
    const req = protocol.request(options, (res) => {
      let body = '';
      
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        try {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(body) as T);
          } else {
            let errorMessage = `HTTP ${res.statusCode}`;
            try {
              const error = JSON.parse(body);
              if (error && typeof error.error === 'string') {
                errorMessage = error.error;
              }
            } catch {
              // Keep the HTTP status fallback when the body is not JSON.
            }
            reject(new Error(errorMessage));
          }
        } catch {
          reject(new Error(`Failed to parse response: ${body}`));
        }
      });
    });
    
    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

/**
 * Creates a new snippet on snipit.sh
 */
export async function createSnippet(options: SnippetOptions): Promise<{ url: string; id: string }> {
  const apiUrl = getApiUrl();
  const requestBody = buildCreateBody(options);
  
  const response = await makeRequest<CreateSnippetResponse>(
    'POST',
    `${apiUrl}/api/snippets`,
    requestBody
  );
  
  // Build the full URL
  const fullUrl = `${apiUrl}/${response.id}`;
  
  return {
    url: fullUrl,
    id: response.id
  };
}

/**
 * Retrieves a snippet from snipit.sh
 */
export async function getSnippet(
  idOrUrl: string,
  password?: string
): Promise<{ content: string; language?: string; fileName?: string }> {
  const apiUrl = getApiUrl();
  
  let id: string;
  if (idOrUrl.includes('snipit.sh') || idOrUrl.includes('://')) {
    const url = new URL(idOrUrl);
    id = url.pathname.replace(/^\//, '').split('/')[0];
  } else {
    id = idOrUrl;
  }
  
  const snippetUrl = `${apiUrl}/api/snippets/${id}`;
  let response = await makeRequest<GetSnippetResponse>('GET', snippetUrl);
  
  if (response.requiresPassword) {
    if (!password) {
      throw new Error('Password required');
    }
    response = await makeRequest<GetSnippetResponse>('POST', snippetUrl, { password });
  }
  
  if (typeof response.content !== 'string') {
    throw new Error('No content found in snippet');
  }
  
  return {
    content: response.content,
    language: response.language,
    fileName: response.title
  };
}

/**
 * Parses a snipit.sh URL to extract components
 */
export function parseSnipitUrl(url: string): { id: string; key?: string } | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('snipit')) {
      return null;
    }
    const id = parsed.pathname.replace(/^\//, '').split('/')[0];
    const key = parsed.hash.replace(/^#/, '') || undefined;
    return { id, key };
  } catch {
    return null;
  }
}
