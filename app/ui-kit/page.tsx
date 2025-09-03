'use client';

import { useState } from 'react';
import AppHeader from '@/components/AppHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import VibeTag from '@/components/VibeTag';

export default function UIKitPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  
  return (
    <div className="container py-8">
      <AppHeader />
      
      <div className="mt-8">
        <h1 className="text-3xl font-bold mb-6">UI Component Library</h1>
        <p className="text-body mb-8">
          This page showcases all the UI components used in the VibeFinder application.
        </p>
        
        {/* Typography */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Typography</h2>
          <Card>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Display</h3>
                <p className="text-display">VibeFinder</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Heading</h3>
                <p className="text-heading">Trending Spots Near You</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Body</h3>
                <p className="text-body">
                  Discover the best local experiences based on real-time social media trends.
                  VibeFinder helps you find places that match your vibe.
                </p>
              </div>
            </div>
          </Card>
        </section>
        
        {/* Colors */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Colors</h2>
          <Card>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="h-20 bg-primary rounded-md mb-2"></div>
                <p className="text-sm font-medium">Primary</p>
                <p className="text-xs text-gray-500">hsl(234, 82%, 57%)</p>
              </div>
              <div>
                <div className="h-20 bg-accent rounded-md mb-2"></div>
                <p className="text-sm font-medium">Accent</p>
                <p className="text-xs text-gray-500">hsl(158, 75%, 50%)</p>
              </div>
              <div>
                <div className="h-20 bg-bg rounded-md mb-2"></div>
                <p className="text-sm font-medium">Background</p>
                <p className="text-xs text-gray-500">hsl(0, 0%, 98%)</p>
              </div>
              <div>
                <div className="h-20 bg-surface rounded-md mb-2"></div>
                <p className="text-sm font-medium">Surface</p>
                <p className="text-xs text-gray-500">hsl(0, 0%, 100%)</p>
              </div>
            </div>
          </Card>
        </section>
        
        {/* Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Buttons</h2>
          <Card>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Variants</h3>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Sizes</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">States</h3>
                <div className="flex flex-wrap gap-4">
                  <Button>Normal</Button>
                  <Button disabled>Disabled</Button>
                  <Button isLoading>Loading</Button>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">With Icons</h3>
                <div className="flex flex-wrap gap-4">
                  <Button
                    leftIcon={
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    }
                  >
                    Add New
                  </Button>
                  <Button
                    rightIcon={
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    }
                  >
                    Continue
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </section>
        
        {/* Cards */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card variant="default">
              <h3 className="text-lg font-semibold mb-2">Default Card</h3>
              <p className="text-gray-600">
                This is a default card with medium padding.
              </p>
            </Card>
            
            <Card variant="elevated" padding="lg">
              <h3 className="text-lg font-semibold mb-2">Elevated Card</h3>
              <p className="text-gray-600">
                This is an elevated card with large padding.
              </p>
            </Card>
            
            <Card variant="outlined" padding="sm">
              <h3 className="text-lg font-semibold mb-2">Outlined Card</h3>
              <p className="text-gray-600">
                This is an outlined card with small padding.
              </p>
            </Card>
          </div>
        </section>
        
        {/* Inputs */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Inputs</h2>
          <Card>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Basic Input</h3>
                <Input
                  label="Email"
                  placeholder="Enter your email"
                  helperText="We'll never share your email with anyone else."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">With Error</h3>
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  error="Password must be at least 8 characters long"
                />
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">With Icons</h3>
                <Input
                  label="Search"
                  placeholder="Search for places, vibes, or activities..."
                  leftIcon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  }
                  rightIcon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  }
                />
              </div>
            </div>
          </Card>
        </section>
        
        {/* Modal */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Modal</h2>
          <Card>
            <div className="space-y-4">
              <p className="text-gray-600 mb-4">
                Click the button below to open a modal dialog.
              </p>
              
              <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
              
              <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Modal Title"
              >
                <div className="space-y-4">
                  <p className="text-gray-600">
                    This is a modal dialog. You can close it by clicking the X button,
                    clicking outside the modal, or pressing the ESC key.
                  </p>
                  
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => setIsModalOpen(false)}>
                      Confirm
                    </Button>
                  </div>
                </div>
              </Modal>
            </div>
          </Card>
        </section>
        
        {/* Vibe Tags */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Vibe Tags</h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <VibeTag tag="cozy" />
                <VibeTag tag="lively" />
                <VibeTag tag="trendy" />
                <VibeTag tag="romantic" />
                <VibeTag tag="outdoor" />
                <VibeTag tag="foodie" />
                <VibeTag tag="music" />
                <VibeTag tag="art" />
                <VibeTag tag="nightlife" />
                <VibeTag tag="family-friendly" />
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

