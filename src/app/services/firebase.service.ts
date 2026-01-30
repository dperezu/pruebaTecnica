import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface FeatureFlags {
  enableCategories: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  enableCategories: true
};

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private featureFlags$ = new BehaviorSubject<FeatureFlags>(DEFAULT_FLAGS);
  private initialized = false;

  constructor() {
    this.initializeRemoteConfig();
  }

  getFeatureFlags(): Observable<FeatureFlags> {
    return this.featureFlags$.asObservable();
  }

  getFeatureFlagsValue(): FeatureFlags {
    return this.featureFlags$.getValue();
  }

  isCategoriesEnabled(): boolean {
    return this.featureFlags$.getValue().enableCategories;
  }

  async initializeRemoteConfig(): Promise<void> {
    if (this.initialized) return;

    try {
      if (this.isNativePlatform()) {
        await this.fetchRemoteConfig();
      } else {
        this.featureFlags$.next(DEFAULT_FLAGS);
      }

      this.initialized = true;
    } catch (error) {
      console.error('Error initializing Remote Config:', error);
      this.featureFlags$.next(DEFAULT_FLAGS);
    }
  }

  private async fetchRemoteConfig(): Promise<void> {
    try {
      this.featureFlags$.next(DEFAULT_FLAGS);
    } catch (error) {
      console.error('Error fetching remote config:', error);
      this.featureFlags$.next(DEFAULT_FLAGS);
    }
  }

  async refreshFeatureFlags(): Promise<void> {
    await this.fetchRemoteConfig();
  }

  setFeatureFlag(flag: keyof FeatureFlags, value: boolean): void {
    const currentFlags = this.featureFlags$.getValue();
    this.featureFlags$.next({
      ...currentFlags,
      [flag]: value
    });
  }

  private isNativePlatform(): boolean {
    return typeof (window as any).cordova !== 'undefined' ||
           typeof (window as any).Capacitor !== 'undefined';
  }
}
