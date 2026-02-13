import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Box,
} from '@mui/material'
import { Close } from '@mui/icons-material'
import PropTypes from 'prop-types'

/**
 * Modal - Reusable modal dialog component
 *
 * @param {boolean} open - Controls visibility
 * @param {function} onClose - Callback when modal is closed
 * @param {string} title - Modal title
 * @param {node} children - Content to display in modal body
 * @param {node} actions - Action buttons for footer
 * @param {string} maxWidth - Maximum width of dialog ('xs', 'sm', 'md', 'lg', 'xl', false)
 * @param {boolean} fullWidth - Whether dialog should be full width
 */
export function Modal({ open, onClose, title, children, actions, maxWidth = 'sm', fullWidth = true }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth={fullWidth}>
      {title && (
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {title}
            <IconButton edge="end" onClick={onClose} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
      )}
      <DialogContent>{children}</DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </Dialog>
  )
}

Modal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
  actions: PropTypes.node,
  maxWidth: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', false]),
  fullWidth: PropTypes.bool,
}
