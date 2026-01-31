import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAtom } from 'jotai';
import styled, { keyframes } from 'styled-components';
import { sidebarMinimizedAtom } from './sidebarState';

// Types
export interface SearchItem {
  id: string;
  label: string;
  description?: string;
}

export interface QuickSearchProps {
  items?: SearchItem[];
  onItemSelect?: (id: string) => void;
  placeholder?: string;
}

// Keyframe animations
const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const slideDown = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 300px;
  }
`;

// Styled Components
const SearchContainer = styled.div<{ $isMinimized: boolean }>`
  position: relative;
  width: 100%;
  transition: all 0.2s ease;
`;

const SearchTrigger = styled.div<{ $isMinimized: boolean }>`
  display: ${props => props.$isMinimized ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  background: rgba(100, 108, 255, 0.1);
  border: 1px solid rgba(100, 108, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #646cff;
  font-size: 18px;
  transform: scale(1);

  &:hover {
    background: rgba(100, 108, 255, 0.2);
    border-color: rgba(100, 108, 255, 0.5);
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(100, 108, 255, 0.2);
  }

  &:active {
    transform: scale(0.98);
    transition: all 0.1s ease;
  }

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}`;

const InputWrapper = styled.div<{
  $isMinimized: boolean;
  $isVisible: boolean;
  $isFloating: boolean;
  $top?: number;
  $left?: number;
}>`
  display: ${(props) =>
    props.$isVisible || !props.$isMinimized ? 'flex' : 'none'};
  flex-direction: column;
  position: ${(props) => (props.$isFloating ? 'fixed' : 'relative')};
  left: ${(props) => {
    if (!props.$isFloating) return '0';
    return props.$left !== undefined ? `${props.$left}px` : '0';
  }};
  top: ${(props) => {
    if (!props.$isFloating) return 'auto';
    return props.$top !== undefined ? `${props.$top}px` : 'auto';
  }};
  width: ${(props) => (props.$isFloating ? '250px' : '100%')};
  z-index: 10000;
  background: ${(props) => (props.$isFloating ? '#1a1a1a' : 'transparent')};
  padding: ${(props) => (props.$isFloating ? '8px' : '0')};
  border-radius: ${(props) => (props.$isFloating ? '8px' : '0')};
  box-shadow: ${(props) =>
    props.$isFloating ? '0 4px 12px rgba(0, 0, 0, 0.3)' : 'none'};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  animation: ${(props) => (props.$isFloating ? slideInRight : fadeIn)} ${(props) => (props.$isFloating ? '0.3s' : '0.2s')} cubic-bezier(0.4, 0, 0.2, 1);

  @media (prefers-color-scheme: light) {
    background: ${(props) => (props.$isFloating ? '#ffffff' : 'transparent')};
    box-shadow: ${(props) =>
      props.$isFloating ? '0 4px 12px rgba(0, 0, 0, 0.1)' : 'none'};
  }
`;

const InputContainer = styled.div`
  position: relative;
  width: 100%;
`;

const Spinner = styled.div`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  border: 2px solid rgba(100, 108, 255, 0.2);
  border-top-color: #646cff;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite, ${fadeIn} 0.3s ease-out;
`;

const SearchInput = styled.input`
  width: 90%;
  height: 40px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(100, 108, 255, 0.3);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.87);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform: scale(1);

  &:focus {
    border-color: #646cff;
    background: rgba(255, 255, 255, 0.08);
    box-shadow: 0 0 0 3px rgba(100, 108, 255, 0.1);
    transform: scale(1.01);
  }

  &::placeholder {
    color: rgba(255, 255, 255, 0.4);
    transition: color 0.2s ease;
  }

  &:focus::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }

  @media (prefers-color-scheme: light) {
    background: rgba(0, 0, 0, 0.05);
    color: #213547;
    border-color: rgba(100, 108, 255, 0.3);

    &:focus {
      background: rgba(0, 0, 0, 0.08);
      box-shadow: 0 0 0 3px rgba(100, 108, 255, 0.08);
    }

    &::placeholder {
      color: rgba(33, 53, 71, 0.4);
    }

    &:focus::placeholder {
      color: rgba(33, 53, 71, 0.3);
    }
  }
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-8px);
      max-height: 0;
    }
    to {
      opacity: 1;
      transform: translateY(0);
      max-height: 300px;
    }
  }
  `;
  
const Dropdown = styled.div<{ $isVisible: boolean }>`
  display: ${props => props.$isVisible ? 'block' : 'none'};
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 300px;
  overflow-y: auto;
  overflow-x: hidden;
  background: #1a1a1a;
  border: 1px solid rgba(100, 108, 255, 0.3);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 1001;
  animation: ${props => props.$isVisible ? slideDown : 'none'} 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(100, 108, 255, 0.3);
    border-radius: 3px;
    transition: background 0.2s ease;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: rgba(100, 108, 255, 0.5);
  }

  @media (prefers-color-scheme: light) {
    background: #ffffff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const DropdownItem = styled.div`
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border-bottom: 1px solid rgba(100, 108, 255, 0.1);
  transform: translateX(0);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: #646cff;
    transform: scaleY(0);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: rgba(100, 108, 255, 0.1);
    transform: translateX(4px);
    padding-left: 16px;

    &::before {
      transform: scaleY(1);
    }
  }

  &:active {
    transform: translateX(2px) scale(0.98);
    transition: all 0.1s ease;
  }

  .item-label {
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.87);
    margin-bottom: 2px;
    transition: color 0.2s ease;
  }

  .item-description {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    transition: color 0.2s ease;
  }

  &:hover .item-label {
    color: #646cff;
  }

  &:hover .item-description {
    color: rgba(255, 255, 255, 0.7);
  }

  @media (prefers-color-scheme: light) {
    .item-label {
      color: #213547;
    }

    .item-description {
      color: rgba(33, 53, 71, 0.6);
    }

    &:hover .item-label {
      color: #646cff;
    }

    &:hover .item-description {
      color: rgba(33, 53, 71, 0.8);
    }
  }
`;

const EmptyState = styled.div`
  padding: 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;

  @media (prefers-color-scheme: light) {
    color: rgba(33, 53, 71, 0.6);
  }
`;

const LoadingState = styled.div`
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;

  .loader {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(100, 108, 255, 0.2);
    border-top-color: #646cff;
    border-radius: 50%;
    animation: ${spin} 0.8s linear infinite;
  }

  @media (prefers-color-scheme: light) {
    color: rgba(33, 53, 71, 0.6);
  }
`;

export const QuickSearch: React.FC<QuickSearchProps> = ({ 
  items = [],
  onItemSelect,
  placeholder = "Search..." 
}) => {
  const [isMinimized] = useAtom(sidebarMinimizedAtom);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
  const [showInputSpinner, setShowInputSpinner] = useState(false);
  const [showDropdownLoader, setShowDropdownLoader] = useState(false);
  const [isInputVisible, setIsInputVisible] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [portalPosition, setPortalPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Filter items based on debounced search value
  const filteredItems = debouncedSearchValue
    ? items.filter(item =>
        item.label.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
        item.description?.toLowerCase().includes(debouncedSearchValue.toLowerCase())
      )
    : items;

  // Sequential loading stages effect
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchValue) {
      const timers: NodeJS.Timeout[] = [];
      
      // Stage 1: Debounce (wait for user to stop typing) - 400ms
      const debounceTimer = setTimeout(() => {
        // Stage 2: Show input spinner - 800ms
        setShowInputSpinner(true);
        setIsDropdownOpen(false);
        
        const spinnerTimer = setTimeout(() => {
          // Stage 3: Hide input spinner, show dropdown with loader - 800ms
          setShowInputSpinner(false);
          setIsDropdownOpen(true);
          setShowDropdownLoader(true);
          
          const loaderTimer = setTimeout(() => {
            // Stage 4: Show results
            setDebouncedSearchValue(searchValue);
            setShowDropdownLoader(false);
          }, 800);
          
          timers.push(loaderTimer);
        }, 800);
        
        timers.push(spinnerTimer);
      }, 400);
      
      timers.push(debounceTimer);
      searchTimeoutRef.current = debounceTimer;

      return () => {
        timers.forEach(timer => clearTimeout(timer));
      };
    } else {
      const clearTimer = setTimeout(() => {
        setDebouncedSearchValue('');
        setShowInputSpinner(false);
        setShowDropdownLoader(false);
        setIsDropdownOpen(false);
      }, 0);
      
      return () => clearTimeout(clearTimer);
    }
  }, [searchValue]);

  // Update portal position when trigger is shown
  const updatePortalPosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPortalPosition({
        top: rect.top,
        left: rect.right + 8, // 8px gap from the trigger
      });
    }
  };

  // Handle hover on trigger (minimized mode)
  const handleTriggerMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    updatePortalPosition();
    setIsInputVisible(true);
    // Focus input after it becomes visible
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleContainerMouseLeave = () => {
    // Don't hide if there's content in the input
    if (searchValue) return;
    
    hoverTimeoutRef.current = setTimeout(() => {
      setIsInputVisible(false);
      setIsDropdownOpen(false);
    }, 200);
  };

  const handleContainerMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  };

  // Handle trigger click (minimized mode)
  const handleTriggerClick = () => {
    updatePortalPosition();
    setIsInputVisible(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    // Reset states when user types again
    if (value) {
      setShowInputSpinner(false);
      setShowDropdownLoader(false);
      setIsDropdownOpen(false);
    }
  };

  // Handle input focus
  const handleInputFocus = () => {
    if (searchValue || items.length > 0) {
      setIsDropdownOpen(true);
    }
  };

  // Handle item selection
  const handleItemClick = (id: string) => {
    onItemSelect?.(id);
    setSearchValue('');
    setIsDropdownOpen(false);
    if (isMinimized) {
      setIsInputVisible(false);
    }
  };

  // Handle close button click
  const handleClose = () => {
    setSearchValue('');
    setIsDropdownOpen(false);
    if (isMinimized) {
      setIsInputVisible(false);
    }
  };

  // Handle ESC key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  const isFloating = isMinimized && isInputVisible;
  const shouldShowDropdown = isDropdownOpen && searchValue.length > 0;

  // Handle click outside and window events
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isClickInContainer = containerRef.current?.contains(event.target as Node);
      const isClickInPortal = portalRef.current?.contains(event.target as Node);
      
      if (!isClickInContainer && !isClickInPortal) {
        if (!searchValue && isMinimized) {
          setIsInputVisible(false);
        }
        setIsDropdownOpen(false);
      }
    };

    const handleScroll = () => {
      if (isFloating && isInputVisible) {
        updatePortalPosition();
      }
    };

    const handleResize = () => {
      if (isFloating && isInputVisible) {
        updatePortalPosition();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, [searchValue, isMinimized, isInputVisible, isFloating]);

  const inputContent = (
    <InputWrapper
      ref={portalRef}
      $isMinimized={isMinimized}
      $isVisible={isInputVisible}
      $isFloating={isFloating}
      $top={portalPosition.top}
      $left={portalPosition.left}
    >
      <InputContainer>
        <SearchInput
          ref={inputRef}
          type="text"
          value={searchValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        {showInputSpinner && <Spinner />}
      </InputContainer>

      {/* Dropdown results */}
      <Dropdown $isVisible={!!shouldShowDropdown}>
        {showDropdownLoader ? (
          <LoadingState>
            <div className="loader" />
            <span>Loading results...</span>
          </LoadingState>
        ) : filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <DropdownItem
              key={item.id}
              onClick={() => handleItemClick(item.id)}
            >
              <div className="item-label">{item.label}</div>
              {item.description && (
                <div className="item-description">{item.description}</div>
              )}
            </DropdownItem>
          ))
        ) : (
          <EmptyState>No results found</EmptyState>
        )}
      </Dropdown>
    </InputWrapper>
  );

  return (
    <SearchContainer 
      ref={containerRef}
      $isMinimized={isMinimized}
      onMouseLeave={handleContainerMouseLeave}
      onMouseEnter={handleContainerMouseEnter}
    >
      {/* Minimized trigger button */}
      <SearchTrigger
        ref={triggerRef}
        $isMinimized={isMinimized}
        onMouseEnter={handleTriggerMouseEnter}
        onClick={handleTriggerClick}
        title="Search"
      >
        🔍
      </SearchTrigger>

      {/* Input wrapper - use portal when floating, otherwise render inline */}
      {isFloating ? createPortal(inputContent, document.body) : inputContent}
    </SearchContainer>
  );
};

export default QuickSearch;
